from pydantic import BaseModel
from typing import Optional


class ProductBase(BaseModel):
    name: str
    category: str
    purchase_price: float
    selling_price: float
    stock: int
    unit: str
    barcode: str
    description: Optional[str] = ""


class ProductCreate(ProductBase):
    pass


class ProductUpdate(ProductBase):
    pass


class ProductResponse(ProductBase):
    id: int

    class Config:
        from_attributes = True