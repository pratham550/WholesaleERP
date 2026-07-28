from datetime import datetime

from sqlalchemy.orm import Session

from app.models.inventory import StockMovement


class InventoryRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self,
        product_id: int,
        change_qty: int,
        reason: str,
        resulting_stock: int,
        reference_type: str | None = None,
        reference_id: int | None = None,
        notes: str = "",
        created_by: int | None = None,
    ) -> StockMovement:
        movement = StockMovement(
            product_id=product_id,
            change_qty=change_qty,
            reason=reason,
            reference_type=reference_type,
            reference_id=reference_id,
            resulting_stock=resulting_stock,
            notes=notes,
            created_by=created_by,
        )
        self.db.add(movement)
        self.db.flush()
        return movement

    def list_movements(
        self,
        product_id: int | None = None,
        reason: str | None = None,
        date_from: datetime | None = None,
        date_to: datetime | None = None,
        skip: int = 0,
        limit: int = 50,
    ):
        query = self.db.query(StockMovement)
        if product_id is not None:
            query = query.filter(StockMovement.product_id == product_id)
        if reason:
            query = query.filter(StockMovement.reason == reason)
        if date_from:
            query = query.filter(StockMovement.created_at >= date_from)
        if date_to:
            query = query.filter(StockMovement.created_at <= date_to)
        total = query.count()
        items = query.order_by(StockMovement.created_at.desc()).offset(skip).limit(limit).all()
        return total, items
