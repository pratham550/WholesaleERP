import io

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_roles
from app.config import CUSTOMER_MANAGE_ROLES
from app.database import get_db
from app.models.user import User
from app.schemas.customer import CustomerCreate, CustomerListResponse, CustomerResponse, CustomerSelfUpdate, CustomerUpdate
from app.services.customer_service import CustomerService

router = APIRouter(prefix="/customers", tags=["Customers"])

require_customer_manage = require_roles(*CUSTOMER_MANAGE_ROLES)


def get_customer_service(db: Session = Depends(get_db)) -> CustomerService:
    return CustomerService(db)


@router.get("/export-excel")
def export_excel(service: CustomerService = Depends(get_customer_service)):
    # Public like the other export endpoints - reached via window.open which can't send auth headers.
    data = service.export_to_excel()
    return StreamingResponse(
        io.BytesIO(data),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=customers_export.xlsx"},
    )


@router.get("/me", response_model=CustomerResponse)
def get_my_profile(current_user: User = Depends(get_current_user), service: CustomerService = Depends(get_customer_service)):
    return service.get_my_profile(current_user.id)


@router.put("/me", response_model=CustomerResponse)
def update_my_profile(
    payload: CustomerSelfUpdate,
    current_user: User = Depends(get_current_user),
    service: CustomerService = Depends(get_customer_service),
):
    return service.update_my_profile(current_user.id, payload)


@router.get("/", response_model=CustomerListResponse, dependencies=[Depends(require_customer_manage)])
def get_customers(
    page: int = 1,
    page_size: int = 20,
    q: str | None = None,
    service: CustomerService = Depends(get_customer_service),
):
    return service.list_customers(page=page, page_size=page_size, q=q)


@router.get("/{customer_id}", response_model=CustomerResponse, dependencies=[Depends(require_customer_manage)])
def get_customer(customer_id: int, service: CustomerService = Depends(get_customer_service)):
    return service.get_customer(customer_id)


@router.post("/", response_model=CustomerResponse, dependencies=[Depends(require_customer_manage)])
def add_customer(customer: CustomerCreate, service: CustomerService = Depends(get_customer_service)):
    return service.create_customer(customer)


@router.put("/{customer_id}", response_model=CustomerResponse, dependencies=[Depends(require_customer_manage)])
def update_customer(customer_id: int, customer: CustomerUpdate, service: CustomerService = Depends(get_customer_service)):
    return service.update_customer(customer_id, customer)


@router.delete("/{customer_id}", dependencies=[Depends(require_customer_manage)])
def delete_customer(customer_id: int, service: CustomerService = Depends(get_customer_service)):
    return service.delete_customer(customer_id)
