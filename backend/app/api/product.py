import io
import os
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_roles
from app.config import INVENTORY_ROLES
from app.database import get_db
from app.schemas.product import (
    BulkDeleteRequest,
    BulkUpdateRequest,
    ProductCreate,
    ProductListResponse,
    ProductResponse,
    ProductStatsResponse,
    ProductUpdate,
)
from app.services.product_service import ProductService

router = APIRouter(prefix="/products", tags=["Products"])

require_inventory_write = require_roles(*INVENTORY_ROLES)


def get_product_service(db: Session = Depends(get_db)) -> ProductService:
    return ProductService(db)


@router.get("/", response_model=ProductListResponse, dependencies=[Depends(get_current_user)])
def get_products(
    page: int = 1,
    page_size: int = 20,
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
    service: ProductService = Depends(get_product_service),
):
    return service.list_products(
        page=page,
        page_size=page_size,
        q=q,
        category=category,
        brand=brand,
        min_price=min_price,
        max_price=max_price,
        supplier=supplier,
        status=status,
        stock_filter=stock_filter,
        sort_by=sort_by,
        sort_order=sort_order,
    )


@router.get("/stats", response_model=ProductStatsResponse, dependencies=[Depends(get_current_user)])
def get_product_stats(service: ProductService = Depends(get_product_service)):
    return service.get_stats()


@router.get("/export-csv")
def export_csv(service: ProductService = Depends(get_product_service)):
    # Reached via direct browser navigation/window.open, which can't attach an
    # Authorization header - kept public like the qrcode/barcode endpoints below.
    csv_text = service.export_to_csv()
    buffer = io.StringIO(csv_text)
    return StreamingResponse(
        buffer,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=products_export.csv"},
    )


@router.get("/export-excel")
def export_excel(service: ProductService = Depends(get_product_service)):
    data = service.export_to_excel()
    return StreamingResponse(
        io.BytesIO(data),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=products_export.xlsx"},
    )


@router.post("/upload-csv", dependencies=[Depends(require_inventory_write)])
async def upload_csv(file: UploadFile = File(...), service: ProductService = Depends(get_product_service)):
    contents = await file.read()
    text = contents.decode("utf-8", errors="ignore")
    return service.import_from_csv(text)


@router.post("/upload-excel", dependencies=[Depends(require_inventory_write)])
async def upload_excel(file: UploadFile = File(...), service: ProductService = Depends(get_product_service)):
    contents = await file.read()
    return service.import_from_excel(contents)


@router.post("/bulk-delete", dependencies=[Depends(require_inventory_write)])
def bulk_delete(payload: BulkDeleteRequest, service: ProductService = Depends(get_product_service)):
    return service.bulk_delete(payload.ids)


@router.post("/bulk-update", dependencies=[Depends(require_inventory_write)])
def bulk_update(payload: BulkUpdateRequest, service: ProductService = Depends(get_product_service)):
    return service.bulk_update(payload.ids, payload.updates, payload.percent_change)


@router.get("/{product_id}", response_model=ProductResponse, dependencies=[Depends(get_current_user)])
def get_product(product_id: int, service: ProductService = Depends(get_product_service)):
    return service.get_product(product_id)


@router.post("/", response_model=ProductResponse, dependencies=[Depends(require_inventory_write)])
def add_product(product: ProductCreate, service: ProductService = Depends(get_product_service)):
    return service.create_product(product)


@router.put("/{product_id}", response_model=ProductResponse, dependencies=[Depends(require_inventory_write)])
def update_product(product_id: int, product: ProductUpdate, service: ProductService = Depends(get_product_service)):
    return service.update_product(product_id, product)


@router.delete("/{product_id}", dependencies=[Depends(require_inventory_write)])
def delete_product(product_id: int, service: ProductService = Depends(get_product_service)):
    return service.delete_product(product_id)


@router.post("/{product_id}/upload-image", response_model=ProductResponse, dependencies=[Depends(require_inventory_write)])
async def upload_product_image(
    product_id: int, file: UploadFile = File(...), service: ProductService = Depends(get_product_service)
):
    product = service.get_product(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    upload_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads")
    os.makedirs(upload_dir, exist_ok=True)

    ext = os.path.splitext(file.filename)[1] or ".jpg"
    filename = f"product_{product_id}_{uuid4().hex}{ext}"
    dest_path = os.path.join(upload_dir, filename)

    with open(dest_path, "wb") as out_file:
        contents = await file.read()
        out_file.write(contents)

    image_url = f"/uploads/{filename}"
    return service.set_image(product_id, image_url)


@router.get("/{product_id}/qrcode")
def product_qrcode(product_id: int, service: ProductService = Depends(get_product_service)):
    prod = service.get_product(product_id)
    data = prod.barcode or prod.sku or f"product:{prod.id}"
    try:
        import qrcode
        from io import BytesIO

        img = qrcode.make(data)
        buf = BytesIO()
        img.save(buf, format="PNG")
        buf.seek(0)
        return StreamingResponse(buf, media_type="image/png")
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.get("/{product_id}/barcode")
def product_barcode(product_id: int, service: ProductService = Depends(get_product_service)):
    prod = service.get_product(product_id)
    data = prod.barcode or prod.sku or f"PROD{prod.id}"
    try:
        import barcode
        from barcode.writer import ImageWriter
        from io import BytesIO

        code = barcode.get_barcode_class("code128")(data, writer=ImageWriter())
        buf = BytesIO()
        code.write(buf, options={"write_text": False})
        buf.seek(0)
        return StreamingResponse(buf, media_type="image/png")
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Cannot encode '{data}' as a barcode: {exc}")
