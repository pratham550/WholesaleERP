from sqlalchemy.orm import Session

from app.models.bill import Bill


class BillRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        bill_type: str | None = None,
        status: str | None = None,
        q: str | None = None,
    ):
        query = self.db.query(Bill)
        if bill_type:
            query = query.filter(Bill.bill_type == bill_type)
        if status:
            query = query.filter(Bill.status == status)
        if q:
            like_q = f"%{q}%"
            query = query.filter(
                (Bill.party_name.ilike(like_q)) | (Bill.bill_number.ilike(like_q)) | (Bill.notes.ilike(like_q))
            )
        total = query.count()
        items = query.order_by(Bill.id.desc()).offset(skip).limit(limit).all()
        return total, items

    def get_by_id(self, bill_id: int):
        return self.db.query(Bill).filter(Bill.id == bill_id).first()

    def create_from_dict(self, data: dict) -> Bill:
        bill = Bill(**data)
        self.db.add(bill)
        self.db.flush()
        return bill

    def update(self, bill: Bill, data: dict) -> Bill:
        for key, value in data.items():
            setattr(bill, key, value)
        self.db.flush()
        return bill

    def delete(self, bill: Bill) -> None:
        self.db.delete(bill)
        self.db.flush()
