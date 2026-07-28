from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import require_roles
from app.config import INVENTORY_ROLES
from app.database import get_db
from app.schemas.inventory import (
    InventoryValuationResponse,
    LowStockItem,
    StockAdjustmentRequest,
    StockMovementListResponse,
    StockMovementResponse,
)
from app.services.inventory_service import InventoryService

router = APIRouter(prefix="/inventory", tags=["Inventory"], dependencies=[Depends(require_roles(*INVENTORY_ROLES))])


def get_inventory_service(db: Session = Depends(get_db)) -> InventoryService:
    return InventoryService(db)


@router.get("/movements", response_model=StockMovementListResponse)
def get_movements(
    page: int = 1,
    page_size: int = 50,
    product_id: int | None = None,
    reason: str | None = None,
    date_from: datetime | None = None,
    date_to: datetime | None = None,
    service: InventoryService = Depends(get_inventory_service),
):
    return service.list_movements(
        page=page, page_size=page_size, product_id=product_id, reason=reason,
        date_from=date_from, date_to=date_to,
    )


@router.post("/adjust", response_model=StockMovementResponse)
def adjust_stock(payload: StockAdjustmentRequest, service: InventoryService = Depends(get_inventory_service)):
    return service.adjust_stock(
        product_id=payload.product_id,
        new_quantity=payload.new_quantity,
        delta=payload.delta,
        reason=payload.reason,
        notes=payload.notes or "",
    )


@router.get("/low-stock", response_model=list[LowStockItem])
def get_low_stock(service: InventoryService = Depends(get_inventory_service)):
    return service.low_stock_products()


@router.get("/valuation", response_model=InventoryValuationResponse)
def get_valuation(service: InventoryService = Depends(get_inventory_service)):
    return service.valuation_summary()
