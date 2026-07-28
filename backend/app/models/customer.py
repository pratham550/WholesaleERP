from sqlalchemy import Column, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.database import Base


class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String, nullable=False)

    phone = Column(String)

    email = Column(String)

    address = Column(String)

    credit_limit = Column(Float, default=0)

    outstanding = Column(Float, default=0)

    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=True)

    orders = relationship("Order", back_populates="customer")
    user = relationship("User", back_populates="customer_profile")
