import csv
import io

from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.repositories.product_repository import ProductRepository
from app.schemas.product import ProductCreate, ProductUpdate

CSV_COLUMNS = [
    "id", "name", "sku", "barcode", "category", "brand", "supplier", "status",
    "purchase_price", "selling_price", "mrp", "gst_percent", "hsn_code",
    "opening_stock", "current_stock", "minimum_stock", "maximum_stock", "unit",
    "description",
]

NUMERIC_FIELDS = {
    "purchase_price": float, "selling_price": float, "mrp": float, "gst_percent": float,
    "opening_stock": int, "current_stock": int, "minimum_stock": int, "maximum_stock": int,
}


class ProductService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = ProductRepository(db)

    def _get_or_404(self, product_id):
        product = self.repository.get_by_id(product_id)
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        return product

    def get_product(self, product_id: int):
        return self._get_or_404(product_id)

    def list_products(self, page: int, page_size: int, **filters):
        skip = (page - 1) * page_size
        limit = page_size
        total, items = self.repository.get_all(skip=skip, limit=limit, **filters)
        return {"total": total, "items": items, "page": page, "page_size": page_size}

    def get_stats(self) -> dict:
        return self.repository.get_stats()

    def _normalize(self, data: dict) -> dict:
        if "sku" in data and not data["sku"]:
            data["sku"] = None
        if "barcode" in data and not data["barcode"]:
            data["barcode"] = None
        return data

    def create_product(self, payload: ProductCreate):
        data = self._normalize(payload.model_dump())
        if data.get("sku") and self.repository.get_by_sku(data["sku"]):
            raise HTTPException(status_code=409, detail="A product with this SKU already exists")
        if data.get("barcode") and self.repository.get_by_barcode(data["barcode"]):
            raise HTTPException(status_code=409, detail="A product with this barcode already exists")
        try:
            product = self.repository.create_from_dict(data)
            self.db.commit()
            self.db.refresh(product)
            return product
        except IntegrityError:
            self.db.rollback()
            raise HTTPException(status_code=409, detail="Duplicate SKU or barcode")

    def update_product(self, product_id: int, payload: ProductUpdate):
        product = self._get_or_404(product_id)
        data = self._normalize(payload.model_dump(exclude_unset=True))
        try:
            updated = self.repository.update(product, data)
            self.db.commit()
            self.db.refresh(updated)
            return updated
        except IntegrityError:
            self.db.rollback()
            raise HTTPException(status_code=409, detail="Duplicate SKU or barcode")

    def delete_product(self, product_id: int):
        product = self._get_or_404(product_id)
        if self.repository.has_order_history(product_id):
            raise HTTPException(
                status_code=409,
                detail="Cannot delete a product referenced by existing orders. Set its status to 'discontinued' instead.",
            )
        self.repository.delete(product)
        self.db.commit()
        return {"message": "Product deleted successfully"}

    def set_image(self, product_id: int, image_url: str):
        product = self._get_or_404(product_id)
        product.image_url = image_url
        self.db.commit()
        self.db.refresh(product)
        return product

    def bulk_delete(self, ids: list[int]) -> dict:
        if not ids:
            return {"deleted": 0}
        count = self.repository.bulk_delete(ids)
        self.db.commit()
        return {"deleted": count}

    def bulk_update(self, ids: list[int], updates: dict, percent_change: float | None = None) -> dict:
        if not ids:
            return {"updated": 0}
        if percent_change is not None:
            products = self.repository.get_by_ids(ids)
            for product in products:
                product.selling_price = round(product.selling_price * (1 + percent_change / 100), 2)
            self.db.commit()
            return {"updated": len(products)}
        clean = {k: v for k, v in (updates or {}).items() if v is not None and k in ProductUpdate.model_fields}
        count = self.repository.bulk_update(ids, clean)
        self.db.commit()
        return {"updated": count}

    def _coerce_row(self, row: dict) -> dict:
        clean = {}
        for key, value in row.items():
            if key not in CSV_COLUMNS or key == "id" or value in (None, ""):
                continue
            if key in NUMERIC_FIELDS:
                try:
                    clean[key] = NUMERIC_FIELDS[key](value)
                except (TypeError, ValueError):
                    continue
            else:
                clean[key] = str(value).strip()
        return clean

    def _process_rows(self, rows: list[dict]) -> dict:
        # Each row commits (or rolls back) independently so one bad row can never
        # discard rows already processed earlier in the same import batch.
        created, updated, errors = 0, 0, []
        for index, raw_row in enumerate(rows, start=2):
            try:
                data = self._coerce_row(raw_row)
                if not data.get("name"):
                    raise ValueError("Missing required field 'name'")
                data = self._normalize(data)
                existing = None
                if data.get("sku"):
                    existing = self.repository.get_by_sku(data["sku"])
                if not existing and data.get("barcode"):
                    existing = self.repository.get_by_barcode(data["barcode"])
                if existing:
                    self.repository.update(existing, data)
                    updated += 1
                else:
                    self.repository.create_from_dict(data)
                    created += 1
                self.db.commit()
            except Exception as exc:
                self.db.rollback()
                errors.append({"row": index, "error": str(exc)})
        return {"created": created, "updated": updated, "errors": errors}

    def import_from_csv(self, text: str) -> dict:
        reader = csv.DictReader(io.StringIO(text))
        rows = list(reader)
        if not rows:
            raise HTTPException(status_code=400, detail="CSV file is empty or invalid")
        return self._process_rows(rows)

    def import_from_excel(self, file_bytes: bytes) -> dict:
        try:
            import pandas as pd
        except ImportError:
            raise HTTPException(status_code=500, detail="Excel support is not installed on the server")
        try:
            df = pd.read_excel(io.BytesIO(file_bytes))
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Unable to read Excel file: {exc}")
        rows = df.where(pd.notnull(df), None).to_dict("records")
        if not rows:
            raise HTTPException(status_code=400, detail="Excel file is empty or invalid")
        return self._process_rows(rows)

    def export_to_csv(self) -> str:
        _, items = self.repository.get_all(skip=0, limit=1_000_000)
        buffer = io.StringIO()
        writer = csv.DictWriter(buffer, fieldnames=CSV_COLUMNS)
        writer.writeheader()
        for product in items:
            writer.writerow({col: getattr(product, col, "") for col in CSV_COLUMNS})
        return buffer.getvalue()

    def export_to_excel(self) -> bytes:
        try:
            import pandas as pd
        except ImportError:
            raise HTTPException(status_code=500, detail="Excel support is not installed on the server")
        _, items = self.repository.get_all(skip=0, limit=1_000_000)
        rows = [{col: getattr(product, col, "") for col in CSV_COLUMNS} for product in items]
        df = pd.DataFrame(rows, columns=CSV_COLUMNS)
        buffer = io.BytesIO()
        with pd.ExcelWriter(buffer, engine="openpyxl") as writer:
            df.to_excel(writer, index=False, sheet_name="Products")
        return buffer.getvalue()
