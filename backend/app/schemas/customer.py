from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field


class CustomerBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    phone: Optional[str] = Field(default=None)
    email: Optional[str] = Field(default=None)
    address: Optional[str] = Field(default=None)
    credit_limit: float = Field(default=0.0, ge=0)
    outstanding: float = Field(default=0.0, ge=0)


class CustomerCreate(CustomerBase):
    pass


class CustomerUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=150)
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    credit_limit: Optional[float] = None
    outstanding: Optional[float] = None


class CustomerSelfUpdate(BaseModel):
    """Fields a logged-in customer may edit on their own profile — no credit_limit/outstanding."""

    name: Optional[str] = Field(default=None, min_length=1, max_length=150)
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None


class CustomerResponse(CustomerBase):
    id: int
    user_id: Optional[int] = None
    model_config = ConfigDict(from_attributes=True)


class CustomerListResponse(BaseModel):
    total: int
    items: List[CustomerResponse]
    page: int
    page_size: int
