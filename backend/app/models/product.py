from datetime import datetime

from sqlalchemy import Column, DateTime, Float, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database import Base


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False, index=True)
    category = Column(String(80), nullable=False, default="General")
    brand = Column(String(80), default="")
    purchase_price = Column(Float, nullable=False, default=0.0)
    selling_price = Column(Float, nullable=False, default=0.0)
    mrp = Column(Float, nullable=False, default=0.0)
    gst_percent = Column(Float, default=0.0)
    hsn_code = Column(String(20), default="")
    barcode = Column(String(100), unique=True, index=True)
    sku = Column(String(60), unique=True, nullable=True, index=True)
    opening_stock = Column(Integer, default=0)
    current_stock = Column(Integer, default=0)
    minimum_stock = Column(Integer, default=0)
    maximum_stock = Column(Integer, default=0)
    unit = Column(String(20), default="pcs")
    description = Column(Text, default="")
    image_url = Column(String(250), default="")
    status = Column(String(20), default="active")
    supplier = Column(String(120), default="")
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    order_items = relationship("OrderItem", back_populates="product")
    stock_movements = relationship("StockMovement", back_populates="product")