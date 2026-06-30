from fastapi import FastAPI
from app.api.product import router as product_router
from app.database import Base, engine
from app.models import *

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="WholesaleERP API",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "Wholesale ERP Backend Running 🚀"
    }

app.include_router(product_router)

@app.get("/health")
def health():
    return {
        "status": "OK"
    }