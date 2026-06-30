from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.product import Product
from app.schemas.product import ProductCreate

router = APIRouter(
    prefix="/products",
    tags=["Products"]
)


@router.get("/")
def get_products(db: Session = Depends(get_db)):

    return db.query(Product).all()


@router.post("/")
def add_product(

    product: ProductCreate,

    db: Session = Depends(get_db)

):

    item = Product(**product.model_dump())

    db.add(item)

    db.commit()

    db.refresh(item)

    return item