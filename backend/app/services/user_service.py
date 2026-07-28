from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.repositories.user_repository import UserRepository
from app.schemas.auth import StaffCreate, StaffUpdate
from app.security import get_password_hash


class UserService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = UserRepository(db)

    def list_users(self, page: int = 1, page_size: int = 20, role: str | None = None):
        skip = (page - 1) * page_size
        total, items = self.repository.get_all(skip=skip, limit=page_size, role=role)
        return {"total": total, "items": items, "page": page, "page_size": page_size}

    def get_user(self, user_id: int):
        user = self.repository.get_by_id(user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        return user

    def create_user(self, payload: StaffCreate):
        email = payload.email or None  # "" is a real value for the unique email column, not "no email"
        if self.repository.get_by_username(payload.username):
            raise HTTPException(status_code=409, detail="Username already exists")
        if email and self.repository.get_by_email(email):
            raise HTTPException(status_code=409, detail="Email already in use")
        try:
            user = self.repository.create(
                username=payload.username,
                hashed_password=get_password_hash(payload.password),
                role=payload.role,
                full_name=payload.full_name,
                email=email,
            )
            self.db.commit()
            self.db.refresh(user)
            return user
        except IntegrityError:
            self.db.rollback()
            raise HTTPException(status_code=409, detail="Username or email already in use")

    def update_user(self, user_id: int, payload: StaffUpdate, current_user_id: int):
        user = self.get_user(user_id)
        data = payload.model_dump(exclude_unset=True)
        if "email" in data and not data["email"]:
            data["email"] = None
        password = data.pop("password", None)
        if data.get("is_active") is False and user.id == current_user_id:
            raise HTTPException(status_code=400, detail="You cannot deactivate your own account")
        if password:
            user.hashed_password = get_password_hash(password)
        try:
            updated = self.repository.update(user, data)
            self.db.commit()
            self.db.refresh(updated)
            return updated
        except IntegrityError:
            self.db.rollback()
            raise HTTPException(status_code=409, detail="Email already in use")

    def delete_user(self, user_id: int, current_user_id: int):
        if user_id == current_user_id:
            raise HTTPException(status_code=400, detail="You cannot delete your own account")
        user = self.get_user(user_id)
        self.repository.delete(user)
        self.db.commit()
        return {"message": "User deleted successfully"}
