from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.auth import (
    AccessTokenResponse,
    ChangePasswordRequest,
    CustomerRegisterRequest,
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    LoginRequest,
    RefreshRequest,
    ResetPasswordRequest,
    Token,
    UserOut,
)
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Auth"])


def get_auth_service(db: Session = Depends(get_db)) -> AuthService:
    return AuthService(db)


@router.post("/register-customer", response_model=Token, status_code=201)
def register_customer(payload: CustomerRegisterRequest, service: AuthService = Depends(get_auth_service)):
    return service.register_customer(payload)


@router.post("/login", response_model=Token)
def login(payload: LoginRequest, service: AuthService = Depends(get_auth_service)):
    return service.authenticate(payload.username, payload.password)


@router.post("/refresh", response_model=AccessTokenResponse)
def refresh(payload: RefreshRequest, service: AuthService = Depends(get_auth_service)):
    return service.refresh_access_token(payload.refresh_token)


@router.post("/forgot-password", response_model=ForgotPasswordResponse)
def forgot_password(payload: ForgotPasswordRequest, service: AuthService = Depends(get_auth_service)):
    return service.forgot_password(payload.email)


@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest, service: AuthService = Depends(get_auth_service)):
    return service.reset_password(payload.token, payload.new_password)


@router.post("/change-password")
def change_password(
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    service: AuthService = Depends(get_auth_service),
):
    return service.change_password(current_user, payload.current_password, payload.new_password)


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user
