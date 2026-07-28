from datetime import datetime

from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database import Base


class Bill(Base):
    """A bill/invoice.

    bill_type == "supplier" -> a bill we received from a supplier (money we owe / payable).
    bill_type == "customer" -> an invoice we issued to a customer (money owed to us / receivable).
    """

    __tablename__ = "bills"

    id = Column(Integer, primary_key=True, index=True)

    bill_type = Column(String(20), default="supplier", nullable=False)
    # For supplier bills this is the supplier's name; for customer invoices it mirrors the customer name.
    party_name = Column(String(200), default="")
    # Only set for customer invoices — links back to the customer whose balance this affects.
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=True)

    bill_number = Column(String(100), default="")
    amount = Column(Float, default=0.0, nullable=False)
    amount_paid = Column(Float, default=0.0)
    status = Column(String(20), default="unpaid")  # unpaid | partial | paid

    bill_date = Column(DateTime, default=datetime.utcnow)
    due_date = Column(DateTime, nullable=True)

    notes = Column(Text, default="")
    # Relative path (e.g. /uploads/bill_3_ab12.pdf) to an uploaded scan/photo of the bill, if any.
    file_url = Column(String, default="")

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    customer = relationship("Customer")
