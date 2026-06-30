from sqlalchemy import Column, Integer, String, Float

from app.database import Base


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String, nullable=False)

    category = Column(String)

    purchase_price = Column(Float, default=0)

    selling_price = Column(Float, default=0)

    stock = Column(Integer, default=0)

    unit = Column(String, default="pcs")

    barcode = Column(String, unique=True)