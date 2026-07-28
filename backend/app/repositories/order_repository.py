from sqlalchemy.orm import Session

from app.models.order import Order, OrderItem
from app.models.product import Product


class OrderRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, skip: int = 0, limit: int = 100, status: str | None = None, customer_id: int | None = None):
        query = self.db.query(Order)
        if status:
            query = query.filter(Order.status == status)
        if customer_id is not None:
            query = query.filter(Order.customer_id == customer_id)
        total = query.count()
        items = query.order_by(Order.created_at.desc()).offset(skip).limit(limit).all()
        return total, items

    def get_by_id(self, order_id: int):
        return self.db.query(Order).filter(Order.id == order_id).first()

    def create(self, customer_id: int | None, notes: str, items: list[dict]) -> Order:
        """`items` is a list of {product_id, quantity, unit_price} dicts, price already resolved."""
        order = Order(customer_id=customer_id, status="pending", notes=notes)
        self.db.add(order)
        self.db.flush()

        total = 0.0
        for item in items:
            line_total = round(item["quantity"] * item["unit_price"], 2)
            order_item = OrderItem(
                order_id=order.id,
                product_id=item["product_id"],
                quantity=item["quantity"],
                unit_price=item["unit_price"],
                line_total=line_total,
            )
            self.db.add(order_item)
            order.items.append(order_item)
            total += line_total

        order.total_amount = round(total, 2)
        self.db.flush()
        return order

    def update(self, order: Order, data: dict) -> Order:
        for key, value in data.items():
            setattr(order, key, value)
        self.db.flush()
        return order

    def delete(self, order: Order) -> None:
        self.db.delete(order)
        self.db.flush()

    def get_product_prices(self, product_ids: list[int]) -> dict[int, Product]:
        products = self.db.query(Product).filter(Product.id.in_(product_ids)).all()
        return {p.id: p for p in products}
