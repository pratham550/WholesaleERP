import io

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.config import ADMIN_NOTIFICATION_EMAIL
from app.email_utils import send_email
from app.repositories.customer_repository import CustomerRepository
from app.repositories.order_repository import OrderRepository
from app.schemas.order import OrderCreate, OrderUpdate
from app.services.inventory_service import InventoryService

ORDER_EXCEL_COLUMNS = [
    "id", "customer", "status", "total_amount", "item_count", "notes", "created_at",
]

ORDER_TRANSITIONS: dict[str, set[str]] = {
    "pending": {"confirmed", "cancelled"},
    "confirmed": {"packed", "cancelled"},
    "packed": {"shipped", "cancelled"},
    "shipped": {"delivered", "cancelled"},
    "delivered": {"returned"},
    "cancelled": set(),
    "returned": set(),
}

RESTOCKING_STATUSES = {"cancelled", "returned"}


class OrderService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = OrderRepository(db)
        self.customers = CustomerRepository(db)
        self.inventory_service = InventoryService(db)

    def _resolve_own_customer_id(self, user_id: int) -> int:
        customer = self.customers.get_by_user_id(user_id)
        if not customer:
            raise HTTPException(status_code=400, detail="No customer profile is linked to this account")
        return customer.id

    def list_orders(self, current_user, page: int = 1, page_size: int = 50, status: str | None = None, customer_id: int | None = None):
        if current_user.role == "customer":
            customer_id = self._resolve_own_customer_id(current_user.id)
        skip = (page - 1) * page_size
        total, items = self.repository.get_all(skip=skip, limit=page_size, status=status, customer_id=customer_id)
        return {"total": total, "items": items, "page": page, "page_size": page_size}

    def get_order(self, order_id: int, current_user=None):
        order = self.repository.get_by_id(order_id)
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        if current_user and current_user.role == "customer":
            own_customer_id = self._resolve_own_customer_id(current_user.id)
            if order.customer_id != own_customer_id:
                raise HTTPException(status_code=404, detail="Order not found")
        return order

    def create_order(self, payload: OrderCreate, current_user):
        if not payload.items:
            raise HTTPException(status_code=400, detail="An order must contain at least one item")

        customer_id = payload.customer_id
        if current_user.role == "customer":
            customer_id = self._resolve_own_customer_id(current_user.id)

        product_ids = [item.product_id for item in payload.items]
        products_by_id = self.repository.get_product_prices(product_ids)
        missing = [pid for pid in product_ids if pid not in products_by_id]
        if missing:
            raise HTTPException(status_code=404, detail=f"Product(s) not found: {missing}")

        resolved_items = [
            {
                "product_id": item.product_id,
                "quantity": item.quantity,
                "unit_price": products_by_id[item.product_id].selling_price,
            }
            for item in payload.items
        ]

        try:
            order = self.repository.create(customer_id, payload.notes, resolved_items)
            for item in resolved_items:
                self.inventory_service.record_movement(
                    item["product_id"], -item["quantity"], reason="sale",
                    reference_type="order", reference_id=order.id,
                )
            self.db.commit()
            self.db.refresh(order)
            self._notify_admin_new_order(order)
            return order
        except HTTPException:
            self.db.rollback()
            raise
        except Exception as exc:
            self.db.rollback()
            raise HTTPException(status_code=400, detail="Unable to create order") from exc

    def _notify_admin_new_order(self, order):
        customer = self.customers.get_by_id(order.customer_id) if order.customer_id else None
        lines = [f"New order #{order.id} placed."]
        lines.append(f"Customer: {customer.name if customer else 'Walk-in / no customer'}")
        lines.append(f"Total: Rs. {order.total_amount:,.2f}")
        lines.append(f"Items: {len(order.items)}")
        if order.notes:
            lines.append(f"Notes: {order.notes}")
        # best-effort - a failed notification must never break order creation
        send_email(ADMIN_NOTIFICATION_EMAIL, f"New Order #{order.id} - Wholesale ERP", "\n".join(lines))

    def update_order(self, order_id: int, payload: OrderUpdate):
        order = self.get_order(order_id)
        data = payload.model_dump(exclude_unset=True)
        try:
            updated = self.repository.update(order, data)
            self.db.commit()
            self.db.refresh(updated)
            return updated
        except Exception as exc:
            self.db.rollback()
            raise HTTPException(status_code=400, detail="Unable to update order") from exc

    def update_status(self, order_id: int, new_status: str, current_user, notes: str | None = None):
        order = self.get_order(order_id, current_user)

        if current_user.role == "customer":
            if new_status != "cancelled":
                raise HTTPException(status_code=403, detail="You can only cancel your own orders")

        if new_status == order.status:
            raise HTTPException(status_code=400, detail=f"Order is already in status '{order.status}'")

        allowed = ORDER_TRANSITIONS.get(order.status, set())
        if new_status not in allowed:
            raise HTTPException(
                status_code=400,
                detail=f"Cannot transition order from '{order.status}' to '{new_status}'",
            )

        try:
            if new_status in RESTOCKING_STATUSES:
                reason = "order_cancelled" if new_status == "cancelled" else "order_returned"
                self.inventory_service.restock_order_items(order, reason=reason)
            order.status = new_status
            if notes:
                order.notes = notes
            self.db.commit()
            self.db.refresh(order)
            return order
        except HTTPException:
            self.db.rollback()
            raise
        except Exception as exc:
            self.db.rollback()
            raise HTTPException(status_code=400, detail="Unable to update order status") from exc

    def export_to_excel(self) -> bytes:
        try:
            import pandas as pd
        except ImportError:
            raise HTTPException(status_code=500, detail="Excel support is not installed on the server")
        _, items = self.repository.get_all(skip=0, limit=1_000_000)
        # Resolve customer names in one pass so we don't hit the DB per order.
        customer_ids = {o.customer_id for o in items if o.customer_id}
        names = {}
        for cid in customer_ids:
            customer = self.customers.get_by_id(cid)
            names[cid] = customer.name if customer else ""
        rows = []
        for order in items:
            rows.append({
                "id": order.id,
                "customer": names.get(order.customer_id, "Walk-in / no customer"),
                "status": order.status,
                "total_amount": order.total_amount,
                "item_count": len(order.items),
                "notes": order.notes,
                "created_at": order.created_at.strftime("%Y-%m-%d %H:%M") if order.created_at else "",
            })
        df = pd.DataFrame(rows, columns=ORDER_EXCEL_COLUMNS)
        buffer = io.BytesIO()
        with pd.ExcelWriter(buffer, engine="openpyxl") as writer:
            df.to_excel(writer, index=False, sheet_name="Orders")
        return buffer.getvalue()

    def delete_order(self, order_id: int):
        order = self.get_order(order_id)
        try:
            if order.status not in RESTOCKING_STATUSES:
                self.inventory_service.restock_order_items(order, reason="order_cancelled")
            self.repository.delete(order)
            self.db.commit()
            return {"message": "Order deleted successfully"}
        except HTTPException:
            self.db.rollback()
            raise
        except Exception as exc:
            self.db.rollback()
            raise HTTPException(status_code=400, detail="Unable to delete order") from exc
