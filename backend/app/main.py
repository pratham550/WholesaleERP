from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

from app.api.customer import router as customer_router
from app.api.inventory import router as inventory_router
from app.api.order import router as order_router
from app.api.product import router as product_router
from app.api.auth import router as auth_router
from app.api.user import router as user_router
from app.api.bill import router as bill_router
from app.database import Base, engine
from app.models import customer as customer_model  # noqa: F401
from app.models import inventory as inventory_model  # noqa: F401
from app.models import order as order_model  # noqa: F401
from app.models import product as product_model  # noqa: F401
from app.models import user as user_model  # noqa: F401
from app.models import bill as bill_model  # noqa: F401

app = FastAPI(title="Wholesale ERP API")

# Updated CORS configuration to prevent browser origin blocks during local dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows any local domain or IP combination (localhost vs 127.0.0.1)
    allow_credentials=False,  # Must be False when using the "*" wildcard
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Route registration
app.include_router(product_router)
app.include_router(customer_router)
app.include_router(order_router)
app.include_router(auth_router)
app.include_router(inventory_router)
app.include_router(user_router)
app.include_router(bill_router)

# Serve uploaded files statically
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


@app.on_event("startup")
def startup_event():
    Base.metadata.create_all(bind=engine)
    from app.database import ensure_sqlite_columns
    ensure_sqlite_columns()
    seed_default_admin()


def seed_default_admin():
    import logging

    from app.database import SessionLocal
    from app.repositories.user_repository import UserRepository
    from app.security import get_password_hash

    logger = logging.getLogger("wholesale_erp.startup")
    db = SessionLocal()
    try:
        repo = UserRepository(db)
        total, _ = repo.get_all(skip=0, limit=1, role="admin")
        if total > 0:
            return

        existing = repo.get_by_username("admin")
        if existing:
            # Leftover row from earlier pre-RBAC testing (created with the old default role) - promote it
            # and reset its password to the known default since it predates any real login flow.
            repo.update(existing, {"role": "admin", "is_active": True, "hashed_password": get_password_hash("Admin@123")})
            db.commit()
            logger.warning(
                "Existing user 'admin' promoted to the admin role and its password reset to 'Admin@123'. "
                "Log in and change this password immediately from Settings."
            )
            return

        repo.create(
            username="admin",
            hashed_password=get_password_hash("Admin@123"),
            role="admin",
            full_name="Administrator",
            email=None,
        )
        db.commit()
        logger.warning(
            "No admin account existed - created default admin (username='admin', password='Admin@123'). "
            "Log in and change this password immediately from Settings."
        )
    finally:
        db.close()


@app.get("/")
def root():
    return {"message": "Wholesale ERP Backend Running"}