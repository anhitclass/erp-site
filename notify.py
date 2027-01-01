"""Lead alert email. Sends through SMTP settings from .env; never blocks or breaks a form."""
import logging
import os
import smtplib
import threading
from email.message import EmailMessage

log = logging.getLogger("uvicorn.error")


def _send(subject, body, reply_to=""):
    host = os.getenv("SMTP_HOST", "").strip()
    user = os.getenv("SMTP_USER", "").strip()
    password = os.getenv("SMTP_PASSWORD", "")
    to = os.getenv("LEAD_ALERT_TO", "").strip()
    if not (host and user and password and to):
        log.warning("Lead alert email skipped: SMTP_HOST/SMTP_USER/SMTP_PASSWORD/LEAD_ALERT_TO not set in .env")
        return False
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = os.getenv("SMTP_FROM", user).strip() or user
    msg["To"] = to
    if reply_to:
        msg["Reply-To"] = reply_to
    msg.set_content(body)
    port = int(os.getenv("SMTP_PORT", "587"))
    try:
        if port == 465:
            smtp = smtplib.SMTP_SSL(host, port, timeout=20)
        else:
            smtp = smtplib.SMTP(host, port, timeout=20)
            smtp.starttls()
        with smtp:
            smtp.login(user, password)
            smtp.send_message(msg)
        log.info("Lead alert email sent to %s", to)
        return True
    except Exception:
        log.exception("Lead alert email failed")
        return False


def lead_alert(kind, data, lead_id=None):
    """Fire-and-forget: the visitor's form answer never waits for email."""
    name = str(data.get("name") or "Someone").strip()
    company = str(data.get("company") or "").strip()
    subject = f"New {kind} on midezo.com: {name}" + (f" ({company})" if company else "")
    lines = [f"New {kind} just came in on midezo.com.", ""]
    if lead_id is not None:
        lines.append(f"Lead ID: {lead_id}")
    for key in ("name", "company", "email", "phone", "industry", "source",
                "headache", "message", "audience", "idea", "problem"):
        value = str(data.get(key) or "").strip()
        if value:
            lines.append(f"{key.capitalize()}: {value}")
    tools = data.get("tools") or []
    if tools:
        lines.append("Tools today: " + ", ".join(str(t) for t in tools))
    lines += ["", "Full details are in the admin panel and the leads table."]
    reply_to = str(data.get("email") or "").strip()
    threading.Thread(target=_send, args=(subject, "\n".join(lines), reply_to), daemon=True).start()
