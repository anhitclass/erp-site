"""FastAPI + PostgreSQL backend. Serves the API, the React website and the admin panel (/admin) from one port."""
import json
import logging
import os
import re
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.concurrency import run_in_threadpool

import notify
import store
from admin import create_first_admin, make_router
from database import ROOT, DatabaseUnavailable, open_database

FRONTEND_DIST = ROOT / "frontend" / "dist"
MAX_BODY = 64 * 1024
MAX_EVENT_PAYLOAD = 4 * 1024
SESSION_RE = re.compile(r"^[A-Za-z0-9_-]{1,100}$")
EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
EVENT_RE = re.compile(r"^[A-Za-z0-9_-]{1,64}$")
log = logging.getLogger("uvicorn.error")
# Vite build output such as /assets/index-Ka7X7MkL.js: safe to cache for a long time.
HASHED_ASSET_RE = re.compile(r"^/assets/[^/]+-[A-Za-z0-9_-]{8,}\.(?:js|css|woff2?)$")


def bad_request(message, status_code=400):
    return JSONResponse({"ok": False, "error": message}, status_code=status_code)


async def read_payload(request):
    if request.headers.get("content-type", "").split(";", 1)[0].strip().lower() != "application/json":
        return None, bad_request("Please send JSON (application/json).", 415)
    if request.headers.get("content-length", "").isdigit() and int(request.headers["content-length"]) > MAX_BODY:
        return None, bad_request("Request is too large.", 413)
    body = await request.body()
    if len(body) > MAX_BODY:
        return None, bad_request("Request is too large.", 413)
    if b"\\u0000" in body:  # PostgreSQL text cannot hold this character.
        return None, bad_request("The request contains an unsupported character.")
    try:
        data = json.loads(body)
    except (ValueError, UnicodeDecodeError):
        return None, bad_request("Invalid JSON.")
    if not isinstance(data, dict):
        return None, bad_request("JSON object expected.")
    if any(len(str(x)) > 20000 for x in data.values()):
        return None, bad_request("One or more fields are too long.")
    return data, None


def validate_lead(data, required=("company", "name", "email")):
    for key in required:
        if not isinstance(data.get(key), str) or not data[key].strip():
            return f"{key.capitalize()} is required."
    if not EMAIL_RE.fullmatch(data["email"].strip()) or len(data["email"]) > 254:
        return "Enter a valid email address."
    for field in ("company", "name", "phone", "industry", "source"):
        if len(str(data.get(field) or "")) > 500:
            return f"{field.capitalize()} is too long."
    return None


def valid_phone(value):
    return bool(re.fullmatch(r"\+?[\d\s().-]+", value)) and 8 <= len(re.sub(r"\D", "", value)) <= 15


def text_list(value):
    return isinstance(value, list) and len(value) <= 50 and all(isinstance(item, str) for item in value)


def create_app(database=None):
    database = database or open_database()

    @asynccontextmanager
    async def lifespan(app):
        # The website still opens when PostgreSQL is down; forms then show a clear message.
        log.info("Database: %s", database.name)
        if await run_in_threadpool(database.open):
            message = await run_in_threadpool(create_first_admin, database)
            if message:
                log.warning(message)
        yield
        database.close()

    app = FastAPI(title="ERP Site API", docs_url=None, redoc_url=None, openapi_url=None, lifespan=lifespan)

    @app.exception_handler(DatabaseUnavailable)
    async def database_unavailable(request, error):
        # Visitors get a short message; the reason is only shown in the admin panel and the server log.
        admin = request.url.path.startswith("/api/admin")
        return bad_request(str(error) if admin else "We could not save this right now. Please try again in a few minutes.", 503)

    @app.exception_handler(HTTPException)
    async def http_error(request, error):
        return bad_request(error.detail, error.status_code)

    @app.middleware("http")
    async def response_headers(request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["X-Frame-Options"] = "SAMEORIGIN"
        path = request.url.path
        if path.startswith("/api/"):
            response.headers["Cache-Control"] = "no-store"
        elif response.status_code == 200 and HASHED_ASSET_RE.match(path):
            response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
        elif path in ("/", "/admin", "/admin.html", "/index.html"):
            response.headers["Cache-Control"] = "no-cache"
        return response

    @app.get("/api/health")
    def health():
        with database.connect() as db:
            db.execute("SELECT 1")
        return {"ok": True, "service": "erp-site-python", "database": database.name, "status": "ready"}

    @app.get("/api/site-config")
    def site_config():
        """What the website needs to know at start: the popup settings from the admin panel."""
        try:
            with database.connect() as db:
                return {"ok": True, "popup": store.popup_settings(db)}
        except DatabaseUnavailable:
            return {"ok": True, "popup": {**store.DEFAULT_POPUP, "enabled": False}}

    @app.post("/api/erp-audit")
    async def erp_audit(request: Request):
        data, error = await read_payload(request)
        problem = error or validate_lead(data)
        if problem:
            return problem if error else bad_request(problem)
        if not text_list(data.get("problems", [])):
            return bad_request("Invalid problems list.")
        result = await run_in_threadpool(store.save_audit, database, data)
        notify.lead_alert("ERP audit", data, result.get("leadId"))
        return {"ok": True, "event": "erp_audit", **result}

    @app.post("/api/erp-blueprint")
    async def erp_blueprint(request: Request):
        data, error = await read_payload(request)
        problem = error or validate_lead(data)
        if problem:
            return problem if error else bad_request(problem)
        for field in ("modules", "platforms"):
            if not text_list(data.get(field, [])):
                return bad_request(f"Invalid {field} list.")
        result = await run_in_threadpool(store.save_blueprint, database, data)
        notify.lead_alert("ERP blueprint request", data, result.get("leadId"))
        return {"ok": True, "event": "erp_blueprint", **result}

    @app.post("/api/contact")
    async def contact(request: Request):
        data, error = await read_payload(request)
        problem = error or validate_lead(data)
        if problem:
            return problem if error else bad_request(problem)
        if len(str(data.get("message") or "")) > 1200:
            return bad_request("Message is too long.")
        request_id = await run_in_threadpool(store.save_contact, database, data)
        notify.lead_alert("contact message", data, request_id)
        return {"ok": True, "event": "contact_request", "requestId": request_id}

    @app.post("/api/demo")
    async def demo(request: Request):
        """The "Book a demo call" form."""
        data, error = await read_payload(request)
        problem = error or validate_lead(data, ("name", "email"))
        if problem:
            return problem if error else bad_request(problem)
        phone = str(data.get("phone") or "").strip()
        if phone and not valid_phone(phone):
            return bad_request("Enter a valid phone number with country code.")
        if not text_list(data.get("tools", [])):
            return bad_request("Invalid tools list.")
        if len(str(data.get("headache") or "")) > 1200:
            return bad_request("Please keep the description under 1200 characters.")
        lead_id = await run_in_threadpool(store.save_demo, database, data)
        notify.lead_alert("demo booking", data, lead_id)
        return {"ok": True, "event": "demo_request", "leadId": lead_id}

    @app.post("/api/partnership")
    async def partnership(request: Request):
        """The "Partnership evaluation" form."""
        data, error = await read_payload(request)
        problem = error or validate_lead(data, ("name", "email"))
        if problem:
            return problem if error else bad_request(problem)
        if len(str(data.get("audience") or "")) > 500 or len(str(data.get("idea") or "")) > 2000:
            return bad_request("Please shorten your answer.")
        lead_id = await run_in_threadpool(store.save_partnership, database, data)
        notify.lead_alert("partnership enquiry", data, lead_id)
        return {"ok": True, "event": "partnership_request", "leadId": lead_id}

    @app.post("/api/popup")
    async def popup(request: Request):
        data, error = await read_payload(request)
        if error is not None:
            return error
        email, phone = str(data.get("email") or "").strip(), str(data.get("phone") or "").strip()
        if not email and not phone:
            return bad_request("Enter an email address or a phone number.")
        if email and (len(email) > 254 or not EMAIL_RE.fullmatch(email)):
            return bad_request("Enter a valid email address.")
        if phone and not valid_phone(phone):
            return bad_request("Enter a valid phone number with country code.")
        if data.get("consent") is not True:
            return bad_request("Please agree to be contacted.")
        await run_in_threadpool(store.save_popup, database, data)
        notify.lead_alert("popup signup", data)
        return {"ok": True, "event": "popup"}

    @app.post("/api/chat")
    async def chat(request: Request):
        data, error = await read_payload(request)
        if error is not None:
            return error
        session_id, message = data.get("sessionId"), data.get("message")
        if not isinstance(session_id, str) or not SESSION_RE.fullmatch(session_id):
            return bad_request("A valid sessionId is required.")
        if not isinstance(message, str) or not (1 <= len(message.strip()) <= 600):
            return bad_request("Message must be between 1 and 600 characters.")
        return {"ok": True, "event": "chat", **await run_in_threadpool(store.save_chat, database, session_id, message.strip())}

    @app.post("/api/automation")
    async def automation(request: Request):
        data, error = await read_payload(request)
        if error is not None:
            return error
        event_name = data.get("event", "website_lead")
        if not isinstance(event_name, str) or not EVENT_RE.fullmatch(event_name):
            return bad_request("Invalid event name.")
        payload = data.get("payload", {key: value for key, value in data.items() if key != "event"})
        if not isinstance(payload, dict):
            return bad_request("Event payload must be a JSON object.")
        if len(json.dumps(payload)) > MAX_EVENT_PAYLOAD:
            return bad_request("Event payload is too large.", 413)
        event_id = await run_in_threadpool(store.save_event, database, event_name, payload)
        return {"ok": True, "event": event_name, "eventId": event_id, "received": True}

    app.include_router(make_router(database, read_payload))

    @app.get("/admin")
    @app.get("/admin/")
    def admin_page():
        page = FRONTEND_DIST / "admin.html"
        if not page.exists():
            return bad_request("Build the frontend first: cd frontend && npm install && npm run build", 404)
        return FileResponse(page, headers={"X-Robots-Tag": "noindex"})

    # Serve the optimized React build from the same Python process.
    # After changing frontend code, run: cd frontend && npm install && npm run build
    if (FRONTEND_DIST / "index.html").exists():
        app.mount("/", StaticFiles(directory=str(FRONTEND_DIST), html=True), name="react-frontend")
    else:
        @app.get("/", response_class=HTMLResponse)
        def react_setup_needed():
            return """<!doctype html><html lang='en'><head><meta charset='utf-8'>
            <title>Build the React frontend</title><meta name='viewport' content='width=device-width, initial-scale=1'>
            <style>body{font:16px/1.6 system-ui;background:#0f2e2b;color:#eaf6f2;display:grid;place-items:center;min-height:90vh}
            article{max-width:650px;padding:36px;border-radius:16px;background:#163f3b}code,pre{color:#9fe0d2}</style></head>
            <body><article><h1>The React frontend needs a one-time build</h1>
            <p>The Python API is running. Build the React interface and restart Python:</p>
            <pre>cd frontend
npm install
npm run build
cd ..
python app.py</pre>
            <p>Or run <code>npm run dev</code> inside frontend to see React on port 5173 while Python runs on 3000.</p>
            </article></body></html>"""

    return app


app = create_app()

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host=os.getenv("HOST", "127.0.0.1"), port=int(os.getenv("PORT", "3000")))
