from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.product import router as product_router

app = FastAPI(
    title="Wholesale ERP API"
)

# Allow React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(product_router)


@app.get("/")
def root():
    return {
        "message": "Wholesale ERP Backend Running"
    }