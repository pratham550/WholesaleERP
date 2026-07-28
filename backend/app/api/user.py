from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import require_roles
from app.database import get_db
from app.models.user import User
from app.schemas.auth import StaffCreate, StaffUpdate, UserListResponse, UserOut
from app.services.user_service import UserService

router = APIRouter(prefix="/users", tags=["Users"], dependencies=[Depends(require_roles("admin"))])


def get_user_service(db: Session = Depends(get_db)) -> UserService:
    return UserService(db)


@router.get("/", response_model=UserListResponse)
def list_users(page: int = 1, page_size: int = 20, role: str | None = None, service: UserService = Depends(get_user_service)):
    return service.list_users(page=page, page_size=page_size, role=role)


@router.post("/", response_model=UserOut, status_code=201)
def create_user(payload: StaffCreate, service: UserService = Depends(get_user_service)):
    return service.create_user(payload)


@router.put("/{user_id}", response_model=UserOut)
def update_user(
    user_id: int,
    payload: StaffUpdate,
    current_user: User = Depends(require_roles("admin")),
    service: UserService = Depends(get_user_service),
):
    return service.update_user(user_id, payload, current_user.id)


@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    current_user: User = Depends(require_roles("admin")),
    service: UserService = Depends(get_user_service),
):
    return service.delete_user(user_id, current_user.id)
