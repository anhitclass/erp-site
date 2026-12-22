"""Admin panel API: /api/admin/... Every route except login needs a valid session cookie."""
import csv
import hashlib
import hmac
import io
import os
import re
import secrets
import threading
import time
from datetime import date, datetime

import psycopg
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import JSONResponse, Response
from psycopg.types.json import Jsonb
from starlette.concurrency import run_in_threadpool

import store

COOKIE = "erp_admin"
SESSION_HOURS = 12
MIN_PASSWORD = 10
USERNAME_RE = re.compile(r"^[A-Za-z0-9._@-]{3,60}$")
SCRYPT = {"n": 2**14, "r": 8, "p": 1}


def hash_password(password):
    salt = secrets.token_bytes(16)
    return f"scrypt${salt.hex()}${hashlib.scrypt(password.encode(), salt=salt, **SCRYPT).hex()}"


def check_password(password, stored):
    try:
        _, salt, expected = stored.split("$")
        actual = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), **SCRYPT).hex()
    except (ValueError, AttributeError):
        return False
    return hmac.compare_digest(actual, expected)


# Used when the username is unknown, so both cases take the same time.
DUMMY_HASH = hash_password(secrets.token_hex(16))


def validate_new_user(username, password):
    if not isinstance(username, str) or not USERNAME_RE.fullmatch(username):
        return "Usernames are 3 to 60 letters, numbers, dots, dashes or @."
    if not isinstance(password, str) or not MIN_PASSWORD <= len(password) <= 200:
        return f"Use a password of at least {MIN_PASSWORD} characters."
    return None


def create_user(db, username, password):
    db.execute("INSERT INTO admin_users (username, password_hash) VALUES (%s, %s)", (username, hash_password(password)))


def create_first_admin(database):
    """Creates the admin from ADMIN_USERNAME and ADMIN_PASSWORD in .env, only while there are no admins at all."""
    username, password = os.getenv("ADMIN_USERNAME", "").strip(), os.getenv("ADMIN_PASSWORD", "")
    with database.connect() as db:
        db.execute("SELECT pg_advisory_xact_lock(727403)")
        if db.execute("SELECT 1 FROM admin_users LIMIT 1").fetchone():
            return ""
        if not username or not password:
            return "No admin user yet. Set ADMIN_USERNAME and ADMIN_PASSWORD in .env, or run: python manage.py create-admin"
        problem = validate_new_user(username, password)
        if problem:
            return f"Admin user not created. {problem}"
        create_user(db, username, password)
        return f"Admin user '{username}' created. Sign in at /admin"


class LoginLimiter:
    """Slows down password guessing: 8 wrong tries per address, then a 15 minute wait."""

    def __init__(self, limit=8, window=900):
        self.limit, self.window = limit, window
        self.failures, self.lock = {}, threading.Lock()

    def blocked(self, key):
        with self.lock:
            now = time.monotonic()
            self.failures = {k: recent for k, v in self.failures.items() if (recent := [t for t in v if now - t < self.window])}
            return len(self.failures.get(key, [])) >= self.limit

    def fail(self, key):
        with self.lock:
            self.failures.setdefault(key, []).append(time.monotonic())

    def clear(self, key):
        with self.lock:
            self.failures.pop(key, None)


def token_hash(token):
    return hashlib.sha256(token.encode()).hexdigest()


def csv_safe(value):
    """Stop spreadsheet apps from running cell text such as =HYPERLINK(...) as a formula."""
    if isinstance(value, list):
        value = ", ".join(map(str, value))
    elif isinstance(value, (datetime, date)):
        value = value.isoformat(sep=" ", timespec="seconds") if isinstance(value, datetime) else value.isoformat()
    text_value = "" if value is None else str(value)
    return "'" + text_value if text_value[:1] in ("=", "+", "-", "@", "\t", "\r") else text_value


def make_router(database, read_payload):
    router = APIRouter(prefix="/api/admin")
    limiter = LoginLimiter()
    zone = os.getenv("APP_TIMEZONE", "Asia/Kolkata")

    def current_user(request: Request):
        token = request.cookies.get(COOKIE, "")
        if token:
            with database.connect() as db:
                user = db.execute(
                    """SELECT u.id, u.username FROM admin_sessions s JOIN admin_users u ON u.id = s.user_id
                       WHERE s.token_hash = %s AND s.expires_at > now()""",
                    (token_hash(token),),
                ).fetchone()
            if user:
                return user
        raise HTTPException(401, "Sign in to continue.")

    def page(request):
        def number(name, default, high):
            value = request.query_params.get(name, "")
            return min(int(value), high) if value.isdigit() and len(value) < 10 else default

        size = max(1, number("size", 25, 100))
        return size, max(0, number("page", 1, 10**6) - 1) * size

    async def body(request):
        data, error = await read_payload(request)
        if error is not None:
            raise HTTPException(error.status_code, "Send a valid JSON object.")
        return data

    def known_list(kind):
        if kind not in store.LISTS:
            raise HTTPException(404, "Unknown list.")
        return kind

    @router.post("/login")
    async def login(request: Request):
        data = await body(request)
        username, password = str(data.get("username") or "").strip(), str(data.get("password") or "")
        address = request.client.host if request.client else "unknown"

        def work():
            if limiter.blocked(address):
                raise HTTPException(429, "Too many attempts. Wait 15 minutes and try again.")
            with database.connect() as db:
                user = db.execute("SELECT * FROM admin_users WHERE lower(username) = lower(%s)", (username[:60],)).fetchone()
            valid = check_password(password[:200], user["password_hash"] if user else DUMMY_HASH)
            if not (user and valid):
                limiter.fail(address)
                raise HTTPException(401, "The username or password is not correct.")
            limiter.clear(address)
            token = secrets.token_urlsafe(32)
            with database.connect() as db:
                db.execute("DELETE FROM admin_sessions WHERE expires_at < now()")
                db.execute(
                    "INSERT INTO admin_sessions (token_hash, user_id, expires_at) VALUES (%s, %s, now() + make_interval(hours => %s))",
                    (token_hash(token), user["id"], SESSION_HOURS),
                )
                db.execute("UPDATE admin_users SET last_login_at = now() WHERE id = %s", (user["id"],))
                store.log_activity(db, user["username"], "Signed in")
            return token, user["username"]

        token, name = await run_in_threadpool(work)
        response = JSONResponse({"ok": True, "username": name})
        secure = request.url.scheme == "https" or request.headers.get("x-forwarded-proto") == "https"
        response.set_cookie(COOKIE, token, max_age=SESSION_HOURS * 3600, httponly=True, samesite="strict", secure=secure, path="/")
        return response

    @router.post("/logout")
    def logout(request: Request):
        with database.connect() as db:
            db.execute("DELETE FROM admin_sessions WHERE token_hash = %s", (token_hash(request.cookies.get(COOKIE, "")),))
        response = JSONResponse({"ok": True})
        response.delete_cookie(COOKIE, path="/")
        return response

    @router.get("/me")
    def me(user=Depends(current_user)):
        return {"ok": True, "username": user["username"]}

    @router.get("/overview")
    def overview(user=Depends(current_user)):
        with database.connect() as db:
            return {"ok": True, **store.overview(db, zone)}

    @router.get("/list/{kind}")
    def records(kind: str, request: Request, user=Depends(current_user)):
        size, offset = page(request)
        with database.connect() as db:
            return {"ok": True, **store.list_records(db, known_list(kind), request.query_params, size, offset)}

    @router.get("/export/{kind}.csv")
    def export(kind: str, request: Request, user=Depends(current_user)):
        with database.connect() as db:
            rows = store.list_records(db, known_list(kind), request.query_params, everything=True)["rows"]
            store.log_activity(db, user["username"], "Exported CSV", f"{kind}, {len(rows)} rows")
        out = io.StringIO()
        writer = csv.writer(out)
        if rows:
            writer.writerow(rows[0])
            writer.writerows([csv_safe(value) for value in row.values()] for row in rows)
        name = f"{kind}-{date.today().isoformat()}.csv"
        return Response("\ufeff" + out.getvalue(), media_type="text/csv; charset=utf-8",
                        headers={"Content-Disposition": f'attachment; filename="{name}"'})

    @router.get("/leads/{lead_id}")
    def lead(lead_id: int, user=Depends(current_user)):
        with database.connect() as db:
            detail = store.lead_detail(db, lead_id)
        if not detail:
            raise HTTPException(404, "This lead no longer exists.")
        return {"ok": True, **detail}

    @router.patch("/leads/{lead_id}")
    async def update_lead(lead_id: int, request: Request, user=Depends(current_user)):
        data = await body(request)
        status, notes = data.get("status"), data.get("notes")
        if status is not None and status not in store.STATUSES:
            raise HTTPException(400, "Unknown status.")
        if notes is not None and (not isinstance(notes, str) or len(notes) > 5000):
            raise HTTPException(400, "Notes can hold up to 5000 characters.")

        def work():
            with database.connect() as db:
                row = db.execute(
                    """UPDATE leads SET status = COALESCE(%s, status), notes = COALESCE(%s, notes), updated_at = now()
                       WHERE id = %s RETURNING *""",
                    (status, notes, lead_id),
                ).fetchone()
                if not row:
                    raise HTTPException(404, "This lead no longer exists.")
                store.log_activity(db, user["username"], "Updated lead", f"#{lead_id}" + (f" to {status}" if status else " notes"))
            return {"ok": True, "lead": row}

        return await run_in_threadpool(work)

    @router.delete("/leads/{lead_id}")
    def delete_lead(lead_id: int, user=Depends(current_user)):
        with database.connect() as db:
            if not db.execute("DELETE FROM leads WHERE id = %s", (lead_id,)).rowcount:
                raise HTTPException(404, "This lead no longer exists.")
            store.log_activity(db, user["username"], "Deleted lead", f"#{lead_id}")
        return {"ok": True}

    @router.get("/chats/{session_id}")
    def chat(session_id: str, user=Depends(current_user)):
        with database.connect() as db:
            detail = store.chat_detail(db, session_id)
        if not detail:
            raise HTTPException(404, "This conversation no longer exists.")
        return {"ok": True, **detail}

    @router.delete("/chats/{session_id}")
    def delete_chat(session_id: str, user=Depends(current_user)):
        with database.connect() as db:
            row = db.execute("DELETE FROM chat_sessions WHERE session_id = %s RETURNING lead_id", (session_id,)).fetchone()
            if not row:
                raise HTTPException(404, "This conversation no longer exists.")
            if row["lead_id"]:
                db.execute("DELETE FROM leads WHERE id = %s", (row["lead_id"],))
            store.log_activity(db, user["username"], "Deleted chat", session_id)
        return {"ok": True}

    @router.get("/tables")
    def tables(user=Depends(current_user)):
        with database.connect() as db:
            return {"ok": True, "tables": store.table_counts(db)}

    @router.get("/tables/{name}")
    def table(name: str, request: Request, user=Depends(current_user)):
        if name not in store.TABLES:
            raise HTTPException(404, "Unknown table.")
        size, offset = page(request)
        with database.connect() as db:
            return {"ok": True, **store.table_rows(db, name, size, offset)}

    @router.get("/settings")
    def settings(user=Depends(current_user)):
        with database.connect() as db:
            users = db.execute("SELECT id, username, created_at, last_login_at FROM admin_users ORDER BY id").fetchall()
            return {"ok": True, "popup": store.popup_settings(db), "users": users}

    @router.put("/settings/popup")
    async def save_popup(request: Request, user=Depends(current_user)):
        data = await body(request)
        title, text, delay = data.get("title"), data.get("text"), data.get("delaySeconds")
        if not isinstance(title, str) or not 1 <= len(title.strip()) <= 90:
            raise HTTPException(400, "The heading needs 1 to 90 characters.")
        if not isinstance(text, str) or not 1 <= len(text.strip()) <= 240:
            raise HTTPException(400, "The text needs 1 to 240 characters.")
        if isinstance(delay, bool) or not isinstance(delay, (int, float)) or not 0 <= delay <= 120:
            raise HTTPException(400, "The delay can be 0 to 120 seconds.")
        value = {"enabled": data.get("enabled") is True, "delaySeconds": delay, "title": title.strip(), "text": text.strip()}

        def work():
            with database.connect() as db:
                db.execute(
                    """INSERT INTO site_settings (key, value) VALUES ('popup', %s)
                       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()""",
                    (Jsonb(value),),
                )
                store.log_activity(db, user["username"], "Changed popup settings")
            return {"ok": True, "popup": value}

        return await run_in_threadpool(work)

    @router.post("/users")
    async def add_user(request: Request, user=Depends(current_user)):
        data = await body(request)
        problem = validate_new_user(data.get("username"), data.get("password"))
        if problem:
            raise HTTPException(400, problem)

        def work():
            try:
                with database.connect() as db:
                    create_user(db, data["username"], data["password"])
                    store.log_activity(db, user["username"], "Added admin", data["username"])
            except psycopg.errors.UniqueViolation:
                raise HTTPException(409, "That username is already taken.") from None
            return {"ok": True}

        return await run_in_threadpool(work)

    @router.delete("/users/{user_id}")
    def delete_user(user_id: int, user=Depends(current_user)):
        if user_id == user["id"]:
            raise HTTPException(400, "You cannot remove your own account.")
        with database.connect() as db:
            row = db.execute("DELETE FROM admin_users WHERE id = %s RETURNING username", (user_id,)).fetchone()
            if not row:
                raise HTTPException(404, "This user no longer exists.")
            store.log_activity(db, user["username"], "Removed admin", row["username"])
        return {"ok": True}

    @router.post("/password")
    async def change_password(request: Request, user=Depends(current_user)):
        data = await body(request)
        problem = validate_new_user(user["username"], data.get("newPassword"))
        if problem:
            raise HTTPException(400, problem)
        keep = token_hash(request.cookies.get(COOKIE, ""))

        def work():
            with database.connect() as db:
                row = db.execute("SELECT password_hash FROM admin_users WHERE id = %s", (user["id"],)).fetchone()
                if not check_password(str(data.get("currentPassword") or "")[:200], row["password_hash"]):
                    raise HTTPException(400, "The current password is not correct.")
                db.execute("UPDATE admin_users SET password_hash = %s WHERE id = %s", (hash_password(data["newPassword"]), user["id"]))
                # Sign out every other device.
                db.execute("DELETE FROM admin_sessions WHERE user_id = %s AND token_hash <> %s", (user["id"], keep))
                store.log_activity(db, user["username"], "Changed password")
            return {"ok": True}

        return await run_in_threadpool(work)

    return router
