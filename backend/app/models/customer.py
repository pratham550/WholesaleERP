from sqlalchemy import Column, Integer, String, Float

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