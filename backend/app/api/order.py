import io

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_roles
from app.config import ORDER_MANAGE_ROLES
from app.database import get_db
from app.models.user import User
from app.schemas.order import (
    OrderCreate,
    OrderListResponse,
    OrderResponse,
    OrderStatusUpdate,
    OrderUpdate,
)
from app.services.order_service import OrderService

router = APIRouter(prefix="/orders", tags=["Orders"])

require_order_manage = require_roles(*ORDER_MANAGE_ROLES)
require_order_delete = require_roles("admin", "manager")


def get_order_service(db: Session = Depends(get_db)) -> OrderService:
    return OrderService(db)


@router.get("/export-excel")
def export_excel(service: OrderService = Depends(get_order_service)):
    # Public like the other export endpoints - reached via window.open which can't send auth headers.
    data = service.export_to_excel()
    return StreamingResponse(
        io.BytesIO(data),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=orders_export.xlsx"},
    )


@router.get("/", response_model=OrderListResponse)
def get_orders(
    page: int = 1,
    page_size: int = 50,
    status: str | None = None,
    customer_id: int | None = None,
    current_user: User = Depends(get_current_user),
    service: OrderService = Depends(get_order_service),
):
    return service.list_orders(current_user, page=page, page_size=page_size, status=status, customer_id=customer_id)


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    service: OrderService = Depends(get_order_service),
):
    return service.get_order(order_id, current_user)


@router.post("/", response_model=OrderResponse)
def add_order(
    order: OrderCreate,
    current_user: User = Depends(get_current_user),
    service: OrderService = Depends(get_order_service),
):
    return service.create_order(order, current_user)


@router.put("/{order_id}", response_model=OrderResponse, dependencies=[Depends(require_order_manage)])
def update_order(order_id: int, order: OrderUpdate, service: OrderService = Depends(get_order_service)):
    return service.update_order(order_id, order)


@router.patch("/{order_id}/status", response_model=OrderResponse)
def update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    current_user: User = Depends(get_current_user),
    service: OrderService = Depends(get_order_service),
):
    return service.update_status(order_id, payload.status, current_user, payload.notes)


@router.delete("/{order_id}", dependencies=[Depends(require_order_delete)])
def delete_order(order_id: int, service: OrderService = Depends(get_order_service)):
    return service.delete_order(order_id)
