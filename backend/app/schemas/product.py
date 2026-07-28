from pydantic import BaseModel, ConfigDict, Field
from typing import List, Optional
from datetime import datetime


class ProductBase(BaseModel):
    name: str
    sku: Optional[str] = None
    description: Optional[str] = ""
    barcode: Optional[str] = None
    category: Optional[str] = "General"
    supplier: Optional[str] = ""
    status: Optional[str] = "active"
    brand: Optional[str] = ""
    purchase_price: float = Field(default=0.0, ge=0)
    selling_price: float = Field(default=0.0, ge=0)
    mrp: float = Field(default=0.0, ge=0)
    gst_percent: float = Field(default=0.0, ge=0, le=100)
    hsn_code: Optional[str] = ""
    opening_stock: int = Field(default=0, ge=0)
    current_stock: int = Field(default=0, ge=0)
    minimum_stock: int = Field(default=0, ge=0)
    maximum_stock: int = Field(default=0, ge=0)
    unit: Optional[str] = "pcs"
    image_url: Optional[str] = None


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    sku: Optional[str] = None
    description: Optional[str] = None
    barcode: Optional[str] = None
    category: Optional[str] = None
    supplier: Optional[str] = None
    status: Optional[str] = None
    brand: Optional[str] = None
    purchase_price: Optional[float] = Field(default=None, ge=0)
    selling_price: Optional[float] = Field(default=None, ge=0)
    mrp: Optional[float] = Field(default=None, ge=0)
    gst_percent: Optional[float] = Field(default=None, ge=0, le=100)
    hsn_code: Optional[str] = None
    opening_stock: Optional[int] = Field(default=None, ge=0)
    current_stock: Optional[int] = Field(default=None, ge=0)
    minimum_stock: Optional[int] = Field(default=None, ge=0)
    maximum_stock: Optional[int] = Field(default=None, ge=0)
    unit: Optional[str] = None
    image_url: Optional[str] = None


class ProductResponse(ProductBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class ProductListResponse(BaseModel):
    total: int
    items: List[ProductResponse]
    page: int
    page_size: int


class ProductStatsResponse(BaseModel):
    total_products: int
    total_stock: int
    inventory_value: float
    low_stock: int
    out_of_stock: int
    categories: int


class BulkDeleteRequest(BaseModel):
    ids: List[int]


class BulkUpdateRequest(BaseModel):
    ids: List[int]
    updates: dict = Field(default_factory=dict)
    percent_change: Optional[float] = None
