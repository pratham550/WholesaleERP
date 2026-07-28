from sqlalchemy.orm import Session

from app.models.customer import Customer
from app.schemas.customer import CustomerCreate, CustomerUpdate


class CustomerRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, skip: int = 0, limit: int = 100, q: str | None = None):
        query = self.db.query(Customer)
        if q:
            like_q = f"%{q}%"
            query = query.filter(
                (Customer.name.ilike(like_q)) | (Customer.phone.ilike(like_q)) | (Customer.email.ilike(like_q))
            )
        total = query.count()
        items = query.order_by(Customer.id.desc()).offset(skip).limit(limit).all()
        return total, items

    def get_by_id(self, customer_id: int):
        return self.db.query(Customer).filter(Customer.id == customer_id).first()

    def get_by_user_id(self, user_id: int):
        return self.db.query(Customer).filter(Customer.user_id == user_id).first()

    def create(self, payload: CustomerCreate) -> Customer:
        customer = Customer(**payload.model_dump())
        self.db.add(customer)
        self.db.flush()
        return customer

    def create_linked(self, user_id: int, name: str, email: str | None, phone: str | None, address: str | None) -> Customer:
        customer = Customer(user_id=user_id, name=name, email=email, phone=phone, address=address)
        self.db.add(customer)
        self.db.flush()
        return customer

    def update(self, customer: Customer, payload: CustomerUpdate) -> Customer:
        update_data = payload.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            if value is not None:
                setattr(customer, key, value)
        self.db.flush()
        return customer

    def delete(self, customer: Customer) -> None:
        self.db.delete(customer)
        self.db.flush()
