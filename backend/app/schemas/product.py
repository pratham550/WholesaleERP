from pydantic import BaseModel


class ProductCreate(BaseModel):
    name: str
    category: str
    purchase_price: float
    selling_price: float
    stock: int
    unit: str
    barcode: str
    description: str


class ProductResponse(ProductCreate):
    id: int

    class Config:
        from_attributes = True