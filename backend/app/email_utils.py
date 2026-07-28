import logging
import smtplib
import ssl
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from app import config

logger = logging.getLogger("wholesale_erp.email")


def send_email(to_email: str, subject: str, body: str) -> bool:
    """Best-effort email send. Returns True on success, False otherwise (never raises)."""
    if not config.EMAIL_ENABLED:
        logger.warning("Email not sent (SMTP not configured): to=%s subject=%s", to_email, subject)
        return False
    if not to_email:
        return False

    try:
        message = MIMEMultipart()
        message["From"] = config.SMTP_USER
        message["To"] = to_email
        message["Subject"] = subject
        message.attach(MIMEText(body, "plain"))

        context = ssl.create_default_context()
        with smtplib.SMTP(config.SMTP_HOST, config.SMTP_PORT, timeout=10) as server:
            server.starttls(context=context)
            server.login(config.SMTP_USER, config.SMTP_PASSWORD)
            server.sendmail(config.SMTP_USER, to_email, message.as_string())
        return True
    except Exception:
        logger.exception("Failed to send email to %s", to_email)
        return False
