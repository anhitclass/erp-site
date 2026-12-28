"""Database connection. Settings come from .env: PostgreSQL, or SQLite for local use (see .env.example)."""
import logging
import os
import threading
import time
from contextlib import contextmanager
from pathlib import Path

import psycopg
from psycopg.conninfo import make_conninfo
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

ROOT = Path(__file__).resolve().parent
SCHEMA = ROOT / "schema.sql"
log = logging.getLogger("uvicorn.error")

try:  # .env is read here so the website, manage.py and the tests all use the same credentials.
    from dotenv import load_dotenv

    load_dotenv(ROOT / ".env")
except ImportError:  # python-dotenv is optional; real environment variables still work.
    pass


# Databases created before version 7 only allow the older lead types. The new ones are added once; no data changes.
UPGRADE_LEAD_TYPES = """
DO $$
DECLARE rule RECORD;
BEGIN
    FOR rule IN SELECT conname FROM pg_constraint
        WHERE conrelid = 'leads'::regclass AND contype = 'c'
          AND pg_get_constraintdef(oid) LIKE '%lead_type%' AND pg_get_constraintdef(oid) NOT LIKE '%partnership%'
    LOOP
        EXECUTE format('ALTER TABLE leads DROP CONSTRAINT %I', rule.conname);
        ALTER TABLE leads ADD CONSTRAINT leads_lead_type_check CHECK (lead_type IN
            ('erp_audit', 'erp_blueprint', 'chat', 'contact', 'popup', 'demo', 'partnership'));
    END LOOP;
END $$
"""


class DatabaseUnavailable(Exception):
    """PostgreSQL could not be reached or refused the credentials."""


def conninfo_from_env(**overrides):
    """DATABASE_URL wins if set; otherwise DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD and DB_SSLMODE."""
    url = os.getenv("DATABASE_URL", "").strip()
    if url:
        return make_conninfo(url, connect_timeout=5, **overrides)
    settings = {
        "host": os.getenv("DB_HOST", "localhost"),
        "port": os.getenv("DB_PORT", "5432"),
        "dbname": os.getenv("DB_NAME", "erp_ai"),
        "user": os.getenv("DB_USER", "postgres"),
        "password": os.getenv("DB_PASSWORD", ""),
        "sslmode": os.getenv("DB_SSLMODE", "prefer"),
        "connect_timeout": 5,
        **overrides,
    }
    return make_conninfo(**{key: value for key, value in settings.items() if value != ""})


def explain(error):
    """Turn a PostgreSQL connection error into an instruction. Never includes the password."""
    message = str(error)
    if "password authentication failed" in message or "no password supplied" in message:
        return "PostgreSQL refused the username or password. Check DB_USER and DB_PASSWORD in .env."
    if "does not exist" in message and "database" in message:
        return "The database does not exist yet. Run: python manage.py create-db"
    if "does not exist" in message and "role" in message:
        return "That PostgreSQL user does not exist. Check DB_USER in .env."
    if "permission denied" in message:
        return "This PostgreSQL user may not create tables. Give it CREATE rights on the database, or use its owner."
    return "PostgreSQL could not be reached. Check that it is running, and check DB_HOST and DB_PORT in .env. To run without PostgreSQL on this computer, set DB_ENGINE=sqlite in .env."


class Database:
    name = "postgresql"

    def __init__(self, conninfo=None):
        # UTF-8 on every server, whatever its own default is.
        self.conninfo = make_conninfo(conninfo or conninfo_from_env(), client_encoding="utf8")
        self.pool = None
        self.problem = ""
        self._lock = threading.Lock()
        self._retry_at = 0.0

    def open(self):
        """Connect and create missing tables. Safe to call again; failed attempts are retried every 5 seconds."""
        if self.pool:
            return True
        with self._lock:
            if self.pool:
                return True
            if time.monotonic() < self._retry_at:
                return False
            try:
                with psycopg.connect(self.conninfo) as conn:
                    # Several server processes may start together; only one creates the tables.
                    conn.execute("SELECT pg_advisory_xact_lock(727401)")
                    conn.execute(SCHEMA.read_text(encoding="utf-8"))
                    conn.execute(UPGRADE_LEAD_TYPES)
            except psycopg.Error as error:
                self.problem = explain(error)
                self._retry_at = time.monotonic() + 5
                log.error("Database: %s", self.problem)
                return False
            self.pool = ConnectionPool(
                self.conninfo, min_size=1, max_size=10, timeout=8, open=True,
                kwargs={"row_factory": dict_row}, check=ConnectionPool.check_connection,
            )
            self.problem = ""
            return True

    @contextmanager
    def connect(self):
        """One transaction: committed at the end, rolled back on error."""
        if not self.open():
            raise DatabaseUnavailable(self.problem or "The database is not connected.")
        try:
            with self.pool.connection() as conn:
                yield conn
        except psycopg.OperationalError as error:  # includes PoolTimeout
            log.error("Database: %s", explain(error))
            raise DatabaseUnavailable(explain(error)) from None

    def close(self):
        if self.pool:
            self.pool.close()
            self.pool = None


def engine():
    value = os.getenv("DB_ENGINE", "postgresql").strip().lower()
    if value in ("sqlite", "sqlite3"):
        return "sqlite"
    if value in ("", "postgresql", "postgres"):
        return "postgresql"
    raise SystemExit("DB_ENGINE in .env must be postgresql or sqlite.")


def open_database():
    """The database chosen with DB_ENGINE."""
    if engine() == "sqlite":
        from sqlite_db import SQLiteDatabase

        return SQLiteDatabase()
    return Database()
