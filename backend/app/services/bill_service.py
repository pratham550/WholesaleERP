import io
from datetime import datetime

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories.bill_repository import BillRepository
from app.repositories.customer_repository import CustomerRepository
from app.schemas.bill import BillCreate, BillUpdate

EXCEL_COLUMNS = [
    "id", "bill_type", "party_name", "bill_number", "amount", "amount_paid",
    "balance", "status", "bill_date", "due_date", "notes",
]


class BillService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = BillRepository(db)
        self.customers = CustomerRepository(db)

    def _get_or_404(self, bill_id: int):
        bill = self.repository.get_by_id(bill_id)
        if not bill:
            raise HTTPException(status_code=404, detail="Bill not found")
        return bill

    @staticmethod
    def _derive_status(amount: float, amount_paid: float) -> str:
        amount = amount or 0.0
        amount_paid = amount_paid or 0.0
        if amount > 0 and amount_paid >= amount:
            return "paid"
        if amount_paid > 0:
            return "partial"
        return "unpaid"

    def _fill_party_name(self, data: dict) -> None:
        """For customer invoices, default party_name to the linked customer's name."""
        if data.get("bill_type") == "customer" and data.get("customer_id") and not data.get("party_name"):
            customer = self.customers.get_by_id(data["customer_id"])
            if customer:
                data["party_name"] = customer.name

    def get_bill(self, bill_id: int):
        return self._get_or_404(bill_id)

    def list_bills(self, page: int = 1, page_size: int = 20, bill_type=None, status=None, q=None):
        skip = (page - 1) * page_size
        total, items = self.repository.get_all(skip=skip, limit=page_size, bill_type=bill_type, status=status, q=q)
        return {"total": total, "items": items, "page": page, "page_size": page_size}

    def get_stats(self) -> dict:
        _, items = self.repository.get_all(skip=0, limit=1_000_000)
        now = datetime.utcnow()
        total_payable = 0.0
        total_receivable = 0.0
        overdue_count = 0
        unpaid_count = 0
        for bill in items:
            balance = round((bill.amount or 0.0) - (bill.amount_paid or 0.0), 2)
            if balance > 0:
                unpaid_count += 1
                if bill.bill_type == "supplier":
                    total_payable += balance
                else:
                    total_receivable += balance
                if bill.due_date and bill.due_date < now:
                    overdue_count += 1
        return {
            "total_payable": round(total_payable, 2),
            "total_receivable": round(total_receivable, 2),
            "overdue_count": overdue_count,
            "unpaid_count": unpaid_count,
        }

    def create_bill(self, payload: BillCreate):
        data = payload.model_dump()
        self._fill_party_name(data)
        data["status"] = self._derive_status(data.get("amount"), data.get("amount_paid"))
        try:
            bill = self.repository.create_from_dict(data)
            self.db.commit()
            self.db.refresh(bill)
            return bill
        except Exception as exc:
            self.db.rollback()
            raise HTTPException(status_code=400, detail="Unable to create bill") from exc

    def update_bill(self, bill_id: int, payload: BillUpdate):
        bill = self._get_or_404(bill_id)
        data = payload.model_dump(exclude_unset=True)
        self._fill_party_name({**{"bill_type": bill.bill_type, "customer_id": bill.customer_id}, **data})
        # Recompute status from the resulting amount/amount_paid unless the caller set it explicitly.
        if "status" not in data:
            amount = data.get("amount", bill.amount)
            amount_paid = data.get("amount_paid", bill.amount_paid)
            data["status"] = self._derive_status(amount, amount_paid)
        try:
            updated = self.repository.update(bill, data)
            self.db.commit()
            self.db.refresh(updated)
            return updated
        except Exception as exc:
            self.db.rollback()
            raise HTTPException(status_code=400, detail="Unable to update bill") from exc

    def delete_bill(self, bill_id: int):
        bill = self._get_or_404(bill_id)
        self.repository.delete(bill)
        self.db.commit()
        return {"message": "Bill deleted successfully"}

    def set_file(self, bill_id: int, file_url: str):
        bill = self._get_or_404(bill_id)
        bill.file_url = file_url
        self.db.commit()
        self.db.refresh(bill)
        return bill

    def export_to_excel(self) -> bytes:
        try:
            import pandas as pd
        except ImportError:
            raise HTTPException(status_code=500, detail="Excel support is not installed on the server")
        _, items = self.repository.get_all(skip=0, limit=1_000_000)
        rows = []
        for bill in items:
            balance = round((bill.amount or 0.0) - (bill.amount_paid or 0.0), 2)
            rows.append({
                "id": bill.id,
                "bill_type": bill.bill_type,
                "party_name": bill.party_name,
                "bill_number": bill.bill_number,
                "amount": bill.amount,
                "amount_paid": bill.amount_paid,
                "balance": balance,
                "status": bill.status,
                "bill_date": bill.bill_date.strftime("%Y-%m-%d") if bill.bill_date else "",
                "due_date": bill.due_date.strftime("%Y-%m-%d") if bill.due_date else "",
                "notes": bill.notes,
            })
        df = pd.DataFrame(rows, columns=EXCEL_COLUMNS)
        buffer = io.BytesIO()
        with pd.ExcelWriter(buffer, engine="openpyxl") as writer:
            df.to_excel(writer, index=False, sheet_name="Bills")
        return buffer.getvalue()
