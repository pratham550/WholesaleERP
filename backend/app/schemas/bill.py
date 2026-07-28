from datetime import datetime
from typing import List, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field

BillType = Literal["supplier", "customer"]
BillStatus = Literal["unpaid", "partial", "paid"]


class BillBase(BaseModel):
    bill_type: BillType = "supplier"
    party_name: str = Field(default="", max_length=200)
    customer_id: Optional[int] = None
    bill_number: str = Field(default="", max_length=100)
    amount: float = Field(default=0.0, ge=0)
    amount_paid: float = Field(default=0.0, ge=0)
    status: BillStatus = "unpaid"
    bill_date: Optional[datetime] = None
    due_date: Optional[datetime] = None
    notes: str = ""


class BillCreate(BillBase):
    pass


class BillUpdate(BaseModel):
    bill_type: Optional[BillType] = None
    party_name: Optional[str] = None
    customer_id: Optional[int] = None
    bill_number: Optional[str] = None
    amount: Optional[float] = None
    amount_paid: Optional[float] = None
    status: Optional[BillStatus] = None
    bill_date: Optional[datetime] = None
    due_date: Optional[datetime] = None
    notes: Optional[str] = None


class BillResponse(BillBase):
    id: int
    file_url: Optional[str] = ""
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class BillListResponse(BaseModel):
    total: int
    items: List[BillResponse]
    page: int
    page_size: int


class BillStatsResponse(BaseModel):
    total_payable: float      # outstanding on supplier bills (money we owe)
    total_receivable: float   # outstanding on customer invoices (money owed to us)
    overdue_count: int
    unpaid_count: int
