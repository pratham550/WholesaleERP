from datetime import datetime
from typing import List, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field

OrderStatus = Literal[
    "pending", "confirmed", "packed", "shipped", "delivered", "cancelled", "returned"
]


class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1)


class OrderCreate(BaseModel):
    customer_id: Optional[int] = None
    notes: str = ""
    items: list[OrderItemCreate] = Field(default_factory=list)


class OrderUpdate(BaseModel):
    # status is intentionally NOT here — all status changes must go through
    # PATCH /orders/{id}/status so inventory side-effects can't be bypassed.
    customer_id: Optional[int] = None
    notes: Optional[str] = None


class OrderStatusUpdate(BaseModel):
    status: OrderStatus
    notes: Optional[str] = None


class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    unit_price: float
    line_total: float

    model_config = ConfigDict(from_attributes=True)


class OrderResponse(BaseModel):
    id: int
    customer_id: Optional[int] = None
    status: str
    total_amount: float
    notes: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    items: List[OrderItemResponse] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)


class OrderListResponse(BaseModel):
    total: int
    items: List[OrderResponse]
    page: int
    page_size: int
