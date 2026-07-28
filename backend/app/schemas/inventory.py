from datetime import datetime
from typing import List, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, model_validator

StockReason = Literal[
    "purchase", "sale", "order_cancelled", "order_returned",
    "adjustment", "damaged", "expired", "opening_balance",
]

MANUAL_STOCK_REASONS = {"adjustment", "damaged", "expired", "opening_balance"}


class StockMovementResponse(BaseModel):
    id: int
    product_id: int
    change_qty: int
    reason: str
    reference_type: Optional[str] = None
    reference_id: Optional[int] = None
    resulting_stock: int
    notes: Optional[str] = ""
    created_by: Optional[int] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class StockMovementListResponse(BaseModel):
    total: int
    items: List[StockMovementResponse]
    page: int
    page_size: int


class StockAdjustmentRequest(BaseModel):
    product_id: int
    new_quantity: Optional[int] = Field(default=None, ge=0)
    delta: Optional[int] = None
    reason: Literal["adjustment", "damaged", "expired", "opening_balance"] = "adjustment"
    notes: Optional[str] = ""

    @model_validator(mode="after")
    def check_one_of(self):
        if self.new_quantity is None and self.delta is None:
            raise ValueError("Provide either new_quantity or delta")
        if self.new_quantity is not None and self.delta is not None:
            raise ValueError("Provide only one of new_quantity or delta, not both")
        return self


class LowStockItem(BaseModel):
    id: int
    name: str
    sku: Optional[str] = None
    category: Optional[str] = None
    current_stock: int
    minimum_stock: int
    unit: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class InventoryValuationResponse(BaseModel):
    total_products: int
    total_units: int
    total_cost_value: float
    total_retail_value: float
    low_stock_count: int
    out_of_stock_count: int
