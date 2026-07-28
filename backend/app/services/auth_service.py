from fastapi import HTTPException
from sqlalchemy.orm import Session

from app import config
from app.email_utils import send_email
from app.repositories.customer_repository import CustomerRepository
from app.repositories.user_repository import UserRepository
from app.schemas.auth import CustomerRegisterRequest, StaffCreate
from app.security import (
    create_access_token,
    create_refresh_token,
    create_reset_token,
    decode_token_of_type,
    get_password_hash,
    verify_password,
)


class AuthService:
    def __init__(self, db: Session):
        self.db = db
        self.users = UserRepository(db)
        self.customers = CustomerRepository(db)

    def _issue_tokens(self, user):
        access_token = create_access_token(str(user.username), role=user.role)
        refresh_token = create_refresh_token(str(user.username))
        return {"access_token": access_token, "refresh_token": refresh_token, "token_type": "bearer", "user": user}

    def register_staff(self, payload: StaffCreate):
        email = payload.email or None  # "" is a real value for the unique email column, not "no email"
        if self.users.get_by_username(payload.username):
            raise HTTPException(status_code=409, detail="Username already exists")
        if email and self.users.get_by_email(email):
            raise HTTPException(status_code=409, detail="Email already in use")
        user = self.users.create(
            username=payload.username,
            hashed_password=get_password_hash(payload.password),
            role=payload.role,
            full_name=payload.full_name,
            email=email,
        )
        self.db.commit()
        self.db.refresh(user)
        return user

    def register_customer(self, payload: CustomerRegisterRequest):
        email = payload.email or None
        if self.users.get_by_username(payload.username):
            raise HTTPException(status_code=409, detail="Username already exists")
        if email and self.users.get_by_email(email):
            raise HTTPException(status_code=409, detail="Email already in use")
        try:
            user = self.users.create(
                username=payload.username,
                hashed_password=get_password_hash(payload.password),
                role="customer",
                full_name=payload.name,
                email=email,
            )
            self.customers.create_linked(
                user_id=user.id, name=payload.name, email=email, phone=payload.phone or None, address=payload.address or None
            )
            self.db.commit()
            self.db.refresh(user)
            return self._issue_tokens(user)
        except HTTPException:
            self.db.rollback()
            raise
        except Exception as exc:
            self.db.rollback()
            raise HTTPException(status_code=400, detail="Unable to complete registration") from exc

    def authenticate(self, username: str, password: str):
        user = self.users.get_by_username(username)
        if not user or not verify_password(password, user.hashed_password):
            raise HTTPException(status_code=401, detail="Invalid username or password")
        if not user.is_active:
            raise HTTPException(status_code=403, detail="This account has been deactivated")
        return self._issue_tokens(user)

    def refresh_access_token(self, refresh_token: str):
        payload = decode_token_of_type(refresh_token, "refresh")
        if not payload:
            raise HTTPException(status_code=401, detail="Invalid or expired refresh token")
        user = self.users.get_by_username(payload.get("sub"))
        if not user or not user.is_active:
            raise HTTPException(status_code=401, detail="Invalid or expired refresh token")
        return {"access_token": create_access_token(str(user.username), role=user.role), "token_type": "bearer"}

    def forgot_password(self, email: str):
        generic_message = "If an account with that email exists, a password reset link has been sent."
        user = self.users.get_by_email(email)
        if not user:
            return {"message": generic_message, "reset_token": None, "reset_url": None}

        reset_token = create_reset_token(str(user.username))
        reset_url = f"{config.FRONTEND_URL}/reset-password?token={reset_token}"
        sent = send_email(
            user.email,
            "Reset your Wholesale ERP password",
            f"Hi {user.full_name or user.username},\n\n"
            f"Click the link below to reset your password. This link expires in "
            f"{config.RESET_TOKEN_EXPIRE_MINUTES} minutes.\n\n{reset_url}\n\n"
            "If you didn't request this, you can ignore this email.",
        )

        if sent:
            return {"message": generic_message, "reset_token": None, "reset_url": None}
        # SMTP not configured / send failed - surface the link directly so the flow is still usable in dev
        return {
            "message": "Email delivery is not configured on this server. Use the link below to reset your password.",
            "reset_token": reset_token,
            "reset_url": reset_url,
        }

    def reset_password(self, token: str, new_password: str):
        payload = decode_token_of_type(token, "reset")
        if not payload:
            raise HTTPException(status_code=400, detail="Invalid or expired reset token")
        user = self.users.get_by_username(payload.get("sub"))
        if not user:
            raise HTTPException(status_code=400, detail="Invalid or expired reset token")
        user.hashed_password = get_password_hash(new_password)
        self.db.commit()
        return {"message": "Password has been reset successfully."}

    def change_password(self, user, current_password: str, new_password: str):
        if not verify_password(current_password, user.hashed_password):
            raise HTTPException(status_code=400, detail="Current password is incorrect")
        user.hashed_password = get_password_hash(new_password)
        self.db.commit()
        return {"message": "Password changed successfully."}
