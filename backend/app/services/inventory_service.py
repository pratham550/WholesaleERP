from datetime import datetime

from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.product import Product
from app.repositories.inventory_repository import InventoryRepository
from app.repositories.product_repository import ProductRepository


class InventoryService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = InventoryRepository(db)
        self.product_repository = ProductRepository(db)

    def record_movement(
        self,
        product_id: int,
        change_qty: int,
        reason: str,
        reference_type: str | None = None,
        reference_id: int | None = None,
        notes: str = "",
        created_by: int | None = None,
        allow_negative: bool = False,
    ):
        """Adjusts Product.current_stock and writes a ledger row.

        Does NOT commit — the caller controls the transaction boundary so this can
        participate in a larger unit of work (e.g. an order create/cancel).
        """
        product = self.product_repository.get_by_id(product_id)
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {product_id} not found")

        new_stock = product.current_stock + change_qty
        if new_stock < 0 and not allow_negative:
            raise HTTPException(
                status_code=409,
                detail=f"Insufficient stock for '{product.name}': have {product.current_stock}, requested {-change_qty}",
            )

        product.current_stock = new_stock
        movement = self.repository.create(
            product_id=product_id,
            change_qty=change_qty,
            reason=reason,
            resulting_stock=new_stock,
            reference_type=reference_type,
            reference_id=reference_id,
            notes=notes,
            created_by=created_by,
        )
        self.db.flush()
        return movement

    def restock_order_items(self, order, reason: str):
        for item in order.items:
            self.record_movement(
                item.product_id,
                item.quantity,
                reason=reason,
                reference_type="order",
                reference_id=order.id,
            )

    def adjust_stock(
        self,
        product_id: int,
        new_quantity: int | None = None,
        delta: int | None = None,
        reason: str = "adjustment",
        notes: str = "",
        created_by: int | None = None,
    ):
        product = self.product_repository.get_by_id(product_id)
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")

        if new_quantity is not None:
            change_qty = new_quantity - product.current_stock
        elif delta is not None:
            change_qty = delta
        else:
            raise HTTPException(status_code=400, detail="Provide new_quantity or delta")

        movement = self.record_movement(
            product_id, change_qty, reason=reason, notes=notes, created_by=created_by
        )
        self.db.commit()
        self.db.refresh(movement)
        return movement

    def list_movements(
        self,
        page: int = 1,
        page_size: int = 50,
        product_id: int | None = None,
        reason: str | None = None,
        date_from: datetime | None = None,
        date_to: datetime | None = None,
    ) -> dict:
        skip = (page - 1) * page_size
        total, items = self.repository.list_movements(
            product_id=product_id, reason=reason, date_from=date_from, date_to=date_to,
            skip=skip, limit=page_size,
        )
        return {"total": total, "items": items, "page": page, "page_size": page_size}

    def low_stock_products(self) -> list[Product]:
        return (
            self.db.query(Product)
            .filter(Product.current_stock <= Product.minimum_stock)
            .order_by(Product.current_stock.asc())
            .all()
        )

    def valuation_summary(self) -> dict:
        stats = self.product_repository.get_stats()
        total_retail_value = self.db.query(
            func.coalesce(func.sum(Product.current_stock * Product.selling_price), 0.0)
        ).scalar() or 0.0
        return {
            "total_products": stats["total_products"],
            "total_units": stats["total_stock"],
            "total_cost_value": stats["inventory_value"],
            "total_retail_value": float(total_retail_value),
            "low_stock_count": stats["low_stock"],
            "out_of_stock_count": stats["out_of_stock"],
        }
