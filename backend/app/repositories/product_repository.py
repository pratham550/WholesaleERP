from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.product import Product
from app.models.order import OrderItem


class ProductRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        q: str | None = None,
        category: str | None = None,
        brand: str | None = None,
        min_price: float | None = None,
        max_price: float | None = None,
        supplier: str | None = None,
        status: str | None = None,
        stock_filter: str | None = None,
        sort_by: str | None = None,
        sort_order: str = "desc",
    ):
        query = self.db.query(Product)

        if q:
            like_q = f"%{q}%"
            query = query.filter(
                (Product.name.ilike(like_q))
                | (Product.description.ilike(like_q))
                | (Product.barcode.ilike(like_q))
                | (Product.sku.ilike(like_q))
            )

        if category:
            query = query.filter(Product.category == category)

        if brand:
            query = query.filter(Product.brand == brand)

        if supplier:
            query = query.filter(Product.supplier == supplier)

        if status:
            query = query.filter(Product.status == status)

        if min_price is not None:
            query = query.filter(Product.selling_price >= min_price)

        if max_price is not None:
            query = query.filter(Product.selling_price <= max_price)

        if stock_filter == "low_stock":
            query = query.filter(Product.current_stock <= Product.minimum_stock, Product.current_stock > 0)
        elif stock_filter == "out_of_stock":
            query = query.filter(Product.current_stock <= 0)
        elif stock_filter == "in_stock":
            query = query.filter(Product.current_stock > Product.minimum_stock)

        total = query.count()

        if sort_by:
            sort_col = getattr(Product, sort_by, None)
            if sort_col is not None:
                if sort_order.lower() == "asc":
                    query = query.order_by(sort_col.asc())
                else:
                    query = query.order_by(sort_col.desc())
        else:
            query = query.order_by(Product.created_at.desc())

        items = query.offset(skip).limit(limit).all()
        return total, items

    def get_by_id(self, product_id: int):
        return self.db.query(Product).filter(Product.id == product_id).first()

    def get_by_ids(self, ids: list[int]):
        return self.db.query(Product).filter(Product.id.in_(ids)).all()

    def get_by_barcode(self, barcode: str):
        return self.db.query(Product).filter(Product.barcode == barcode).first()

    def get_by_sku(self, sku: str):
        return self.db.query(Product).filter(Product.sku == sku).first()

    def create_from_dict(self, data: dict) -> Product:
        product = Product(**data)
        self.db.add(product)
        self.db.flush()
        return product

    def update(self, product: Product, data: dict) -> Product:
        for key, value in data.items():
            setattr(product, key, value)
        self.db.flush()
        return product

    def delete(self, product: Product) -> None:
        self.db.delete(product)
        self.db.flush()

    def bulk_delete(self, ids: list[int]) -> int:
        count = self.db.query(Product).filter(Product.id.in_(ids)).delete(synchronize_session=False)
        self.db.flush()
        return count

    def bulk_update(self, ids: list[int], updates: dict) -> int:
        if not updates:
            return 0
        count = self.db.query(Product).filter(Product.id.in_(ids)).update(updates, synchronize_session=False)
        self.db.flush()
        return count

    def get_stats(self) -> dict:
        total_products = self.db.query(func.count(Product.id)).scalar() or 0
        total_stock = self.db.query(func.coalesce(func.sum(Product.current_stock), 0)).scalar() or 0
        inventory_value = self.db.query(
            func.coalesce(func.sum(Product.current_stock * Product.purchase_price), 0.0)
        ).scalar() or 0.0
        low_stock = self.db.query(func.count(Product.id)).filter(
            Product.current_stock <= Product.minimum_stock, Product.current_stock > 0
        ).scalar() or 0
        out_of_stock = self.db.query(func.count(Product.id)).filter(Product.current_stock <= 0).scalar() or 0
        categories = self.db.query(func.count(func.distinct(Product.category))).scalar() or 0
        return {
            "total_products": total_products,
            "total_stock": int(total_stock),
            "inventory_value": float(inventory_value),
            "low_stock": low_stock,
            "out_of_stock": out_of_stock,
            "categories": categories,
        }

    def has_order_history(self, product_id: int) -> bool:
        return self.db.query(OrderItem.id).filter(OrderItem.product_id == product_id).first() is not None
