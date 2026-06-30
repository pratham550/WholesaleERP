from sqlalchemy import Column, Integer, String, Float

from app.database import Base


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    category = Column(String(50))

    purchase_price = Column(Float, default=0)

    selling_price = Column(Float, default=0)

    stock = Column(Integer, default=0)

    unit = Column(String(20), default="pcs")

    barcode = Column(String(100), unique=True)

    description = Column(String(500))