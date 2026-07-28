import os

from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "devsecretkey_change_me")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "120"))
REFRESH_TOKEN_EXPIRE_DAYS = int(os.getenv("REFRESH_TOKEN_EXPIRE_DAYS", "30"))
RESET_TOKEN_EXPIRE_MINUTES = 30

SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
ADMIN_NOTIFICATION_EMAIL = os.getenv("ADMIN_NOTIFICATION_EMAIL") or SMTP_USER

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5174")

EMAIL_ENABLED = bool(SMTP_USER and SMTP_PASSWORD and SMTP_PASSWORD != "PASTE_YOUR_GMAIL_APP_PASSWORD_HERE")

STAFF_ROLES = {"admin", "manager", "sales", "warehouse"}
INVENTORY_ROLES = {"admin", "manager", "warehouse"}
CUSTOMER_MANAGE_ROLES = {"admin", "manager", "sales"}
ORDER_MANAGE_ROLES = {"admin", "manager", "warehouse"}
BILL_MANAGE_ROLES = {"admin", "manager", "sales"}
ALL_ROLES = STAFF_ROLES | {"customer"}
