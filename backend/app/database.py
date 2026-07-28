from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = "sqlite:///./shop.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    future=True,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def ensure_sqlite_columns():
    inspector = inspect(engine)
    if inspector.has_table("products"):
        with engine.begin() as connection:
            existing = [row[1] for row in connection.execute(text("PRAGMA table_info(products)"))]
            columns_to_add = {
                "brand": "TEXT DEFAULT ''",
                "mrp": "FLOAT DEFAULT 0.0",
                "gst_percent": "FLOAT DEFAULT 0.0",
                "hsn_code": "TEXT DEFAULT ''",
                "sku": "TEXT DEFAULT ''",
                "opening_stock": "INTEGER DEFAULT 0",
                "current_stock": "INTEGER DEFAULT 0",
                "minimum_stock": "INTEGER DEFAULT 0",
                "maximum_stock": "INTEGER DEFAULT 0",
                "image_url": "TEXT DEFAULT ''",
                "status": "TEXT DEFAULT 'active'",
                "supplier": "TEXT DEFAULT ''",
                "created_at": "DATETIME",
                "updated_at": "DATETIME",
            }
            for column, definition in columns_to_add.items():
                if column not in existing:
                    connection.execute(text(f"ALTER TABLE products ADD COLUMN {column} {definition}"))

            connection.execute(text("UPDATE products SET created_at = COALESCE(created_at, CURRENT_TIMESTAMP) WHERE created_at IS NULL"))
            connection.execute(text("UPDATE products SET updated_at = COALESCE(updated_at, CURRENT_TIMESTAMP) WHERE updated_at IS NULL"))

    if inspector.has_table("users"):
        with engine.begin() as connection:
            existing = [row[1] for row in connection.execute(text("PRAGMA table_info(users)"))]
            if "is_active" not in existing:
                connection.execute(text("ALTER TABLE users ADD COLUMN is_active BOOLEAN DEFAULT 1"))
                connection.execute(text("UPDATE users SET is_active = 1 WHERE is_active IS NULL"))
            if "role" not in existing:
                connection.execute(text("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'customer'"))

    if inspector.has_table("customers"):
        with engine.begin() as connection:
            existing = [row[1] for row in connection.execute(text("PRAGMA table_info(customers)"))]
            if "user_id" not in existing:
                connection.execute(text("ALTER TABLE customers ADD COLUMN user_id INTEGER"))