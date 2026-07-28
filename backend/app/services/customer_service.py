import io

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories.customer_repository import CustomerRepository
from app.schemas.customer import CustomerCreate, CustomerSelfUpdate, CustomerUpdate

EXCEL_COLUMNS = ["id", "name", "phone", "email", "address", "credit_limit", "outstanding"]


class CustomerService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = CustomerRepository(db)

    def export_to_excel(self) -> bytes:
        try:
            import pandas as pd
        except ImportError:
            raise HTTPException(status_code=500, detail="Excel support is not installed on the server")
        _, items = self.repository.get_all(skip=0, limit=1_000_000)
        rows = [{col: getattr(customer, col, "") for col in EXCEL_COLUMNS} for customer in items]
        df = pd.DataFrame(rows, columns=EXCEL_COLUMNS)
        buffer = io.BytesIO()
        with pd.ExcelWriter(buffer, engine="openpyxl") as writer:
            df.to_excel(writer, index=False, sheet_name="Customers")
        return buffer.getvalue()

    def list_customers(self, page: int = 1, page_size: int = 20, q: str | None = None):
        skip = (page - 1) * page_size
        total, items = self.repository.get_all(skip=skip, limit=page_size, q=q)
        return {"total": total, "items": items, "page": page, "page_size": page_size}

    def get_customer(self, customer_id: int):
        customer = self.repository.get_by_id(customer_id)
        if not customer:
            raise HTTPException(status_code=404, detail="Customer not found")
        return customer

    def get_my_profile(self, user_id: int):
        customer = self.repository.get_by_user_id(user_id)
        if not customer:
            raise HTTPException(status_code=404, detail="No customer profile linked to this account")
        return customer

    def update_my_profile(self, user_id: int, payload: CustomerSelfUpdate):
        customer = self.get_my_profile(user_id)
        try:
            updated = self.repository.update(customer, payload)
            self.db.commit()
            self.db.refresh(updated)
            return updated
        except Exception as exc:
            self.db.rollback()
            raise HTTPException(status_code=400, detail="Unable to update profile") from exc

    def create_customer(self, payload: CustomerCreate):
        try:
            customer = self.repository.create(payload)
            self.db.commit()
            self.db.refresh(customer)
            return customer
        except Exception as exc:
            self.db.rollback()
            raise HTTPException(status_code=400, detail="Unable to create customer") from exc

    def update_customer(self, customer_id: int, payload: CustomerUpdate):
        customer = self.get_customer(customer_id)
        try:
            updated = self.repository.update(customer, payload)
            self.db.commit()
            self.db.refresh(updated)
            return updated
        except Exception as exc:
            self.db.rollback()
            raise HTTPException(status_code=400, detail="Unable to update customer") from exc

    def delete_customer(self, customer_id: int):
        customer = self.get_customer(customer_id)
        self.repository.delete(customer)
        self.db.commit()
        return {"message": "Customer deleted successfully"}
