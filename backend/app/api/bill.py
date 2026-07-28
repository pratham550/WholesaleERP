import io
import os
from uuid import uuid4

from fastapi import APIRouter, Depends, File, UploadFile
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_roles
from app.config import BILL_MANAGE_ROLES
from app.database import get_db
from app.schemas.bill import (
    BillCreate,
    BillListResponse,
    BillResponse,
    BillStatsResponse,
    BillUpdate,
)
from app.services.bill_service import BillService

router = APIRouter(prefix="/bills", tags=["Bills"])

require_bill_manage = require_roles(*BILL_MANAGE_ROLES)


def get_bill_service(db: Session = Depends(get_db)) -> BillService:
    return BillService(db)


@router.get("/", response_model=BillListResponse, dependencies=[Depends(get_current_user)])
def get_bills(
    page: int = 1,
    page_size: int = 20,
    bill_type: str | None = None,
    status: str | None = None,
    q: str | None = None,
    service: BillService = Depends(get_bill_service),
):
    return service.list_bills(page=page, page_size=page_size, bill_type=bill_type, status=status, q=q)


@router.get("/stats", response_model=BillStatsResponse, dependencies=[Depends(get_current_user)])
def get_bill_stats(service: BillService = Depends(get_bill_service)):
    return service.get_stats()


@router.get("/export-excel")
def export_excel(service: BillService = Depends(get_bill_service)):
    # Reached via direct browser navigation/window.open, which can't attach an
    # Authorization header - kept public like the products export endpoints.
    data = service.export_to_excel()
    return StreamingResponse(
        io.BytesIO(data),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=bills_export.xlsx"},
    )


@router.get("/{bill_id}", response_model=BillResponse, dependencies=[Depends(get_current_user)])
def get_bill(bill_id: int, service: BillService = Depends(get_bill_service)):
    return service.get_bill(bill_id)


@router.post("/", response_model=BillResponse, dependencies=[Depends(require_bill_manage)])
def add_bill(bill: BillCreate, service: BillService = Depends(get_bill_service)):
    return service.create_bill(bill)


@router.put("/{bill_id}", response_model=BillResponse, dependencies=[Depends(require_bill_manage)])
def update_bill(bill_id: int, bill: BillUpdate, service: BillService = Depends(get_bill_service)):
    return service.update_bill(bill_id, bill)


@router.delete("/{bill_id}", dependencies=[Depends(require_bill_manage)])
def delete_bill(bill_id: int, service: BillService = Depends(get_bill_service)):
    return service.delete_bill(bill_id)


@router.post("/{bill_id}/upload-file", response_model=BillResponse, dependencies=[Depends(require_bill_manage)])
async def upload_bill_file(bill_id: int, file: UploadFile = File(...), service: BillService = Depends(get_bill_service)):
    # Ensures the bill exists before writing the file to disk.
    service.get_bill(bill_id)

    upload_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads")
    os.makedirs(upload_dir, exist_ok=True)

    ext = os.path.splitext(file.filename)[1] or ".pdf"
    filename = f"bill_{bill_id}_{uuid4().hex}{ext}"
    dest_path = os.path.join(upload_dir, filename)

    with open(dest_path, "wb") as out_file:
        contents = await file.read()
        out_file.write(contents)

    return service.set_file(bill_id, f"/uploads/{filename}")
