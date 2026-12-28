"""SQLite for running the project on your own computer (DB_ENGINE=sqlite in .env). Nothing to install.

The rest of the code is written for PostgreSQL. This module translates that SQL, and converts lists,
JSON and true/false values, so both databases hold the same tables and give the same results.
"""
import json
import os
import re
import sqlite3
import threading
from contextlib import contextmanager
from datetime import date, datetime
from pathlib import Path
from types import SimpleNamespace

import psycopg
from psycopg.types.json import Jsonb

ROOT = Path(__file__).resolve().parent
NOW = "strftime('%Y-%m-%dT%H:%M:%fZ', 'now'{})"
JSON_COLUMNS = {"problems", "modules", "platforms", "tools", "report", "payload", "value"}
BOOLEAN_COLUMNS = {"completed", "consent"}


def sqlite_path():
    path = Path(os.getenv("SQLITE_PATH") or "data/erp_ai.sqlite3")
    return path if path.is_absolute() else ROOT / path


def translate_schema(text):
    text = text.replace("BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY", "INTEGER PRIMARY KEY AUTOINCREMENT")
    text = text.replace("TEXT[] NOT NULL DEFAULT '{}'", "TEXT NOT NULL DEFAULT '[]'").replace("JSONB", "TEXT")
    text = text.replace("TIMESTAMPTZ", "TEXT").replace("DEFAULT now()", f"DEFAULT ({NOW.format('')})")
    return text


def translate(query):
    query = query.replace("%s ILIKE", "? LIKE").replace("ILIKE %s", "LIKE ? ESCAPE '\\'")
    query = re.sub(r"now\(\) - interval '(\d+ days)'", lambda m: NOW.format(f", '-{m[1]}'"), query)
    query = query.replace("now() + make_interval(hours => %s)", NOW.format(", '+' || ? || ' hours'"))
    query = query.replace("now()", NOW.format(""))
    query = query.replace("completed::text", "CASE completed WHEN 1 THEN 'true' ELSE 'false' END")
    query = re.sub(r"(\w+)::text", r"CAST(\1 AS TEXT)", query).replace("::jsonb", "")
    query = re.sub(r"%\((\w+)\)s", r":\1", query)
    return re.sub(r"%s", "?", query)


def to_sqlite(value):
    if isinstance(value, Jsonb):
        value = value.obj
    if isinstance(value, bool):
        return int(value)
    if isinstance(value, (list, dict)):
        return json.dumps(value, ensure_ascii=False)
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    return value


def from_sqlite(name, value):
    if value is None:
        return None
    if name in JSON_COLUMNS and isinstance(value, str):
        return json.loads(value)
    return bool(value) if name in BOOLEAN_COLUMNS else value


class Result:
    def __init__(self, cursor=None):
        names = [column[0] for column in (cursor.description or [])] if cursor else []
        self.description = [SimpleNamespace(name=name) for name in names]
        self.rowcount = cursor.rowcount if cursor else 0
        self.rows = [{n: from_sqlite(n, v) for n, v in zip(names, row)} for row in cursor.fetchall()] if names else []

    def fetchone(self):
        return self.rows.pop(0) if self.rows else None

    def fetchall(self):
        rows, self.rows = self.rows, []
        return rows


class Connection:
    def __init__(self, raw):
        self.raw = raw

    def execute(self, query, params=()):
        if "pg_advisory_xact_lock" in query:
            return Result()  # Not needed: a SQLite transaction already holds the only write lock.
        params = {k: to_sqlite(v) for k, v in params.items()} if isinstance(params, dict) else [to_sqlite(v) for v in params]
        try:
            return Result(self.raw.execute(translate(query), params))
        except sqlite3.IntegrityError as error:
            if "UNIQUE" in str(error):
                raise psycopg.errors.UniqueViolation(str(error)) from None
            raise


def upgrade_lead_types(raw):
    """Databases created before version 7 only allow the older lead types. SQLite cannot change a CHECK rule,
    so the leads table is copied into a new one. Every row, id and link is kept."""
    old = "SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'leads'"
    if "partnership" in raw.execute(old).fetchone()[0]:
        return
    raw.execute("PRAGMA foreign_keys = OFF")  # otherwise dropping the old table would delete the linked answers
    raw.execute("BEGIN IMMEDIATE")
    try:
        if "partnership" not in raw.execute(old).fetchone()[0]:  # another process may have just done it
            schema = translate_schema((ROOT / "schema.sql").read_text(encoding="utf-8"))
            table = re.search(r"CREATE TABLE IF NOT EXISTS leads \(.*?\n\);", schema, re.S)[0]
            last_id = raw.execute("SELECT seq FROM sqlite_sequence WHERE name = 'leads'").fetchone()
            columns = ", ".join(row[1] for row in raw.execute("PRAGMA table_info(leads)"))
            raw.execute(table.replace("IF NOT EXISTS leads", "leads_new"))
            raw.execute(f"INSERT INTO leads_new ({columns}) SELECT {columns} FROM leads")
            raw.execute("DROP TABLE leads")
            raw.execute("ALTER TABLE leads_new RENAME TO leads")
            if last_id:  # ids of deleted leads are not used again
                raw.execute("DELETE FROM sqlite_sequence WHERE name = 'leads'")
                raw.execute("INSERT INTO sqlite_sequence (name, seq) VALUES ('leads', ?)", last_id)
            for index in re.findall(r"CREATE INDEX IF NOT EXISTS \w+ ON leads .*?;", schema):
                raw.execute(index)
        raw.execute("COMMIT")
    except BaseException:
        raw.execute("ROLLBACK")
        raise


class SQLiteDatabase:
    name = "sqlite"
    problem = ""

    def __init__(self, path=None):
        self.path = Path(path or sqlite_path())
        self.ready = False
        self._lock = threading.Lock()

    def _connect(self):
        raw = sqlite3.connect(str(self.path), timeout=15, isolation_level=None)
        raw.execute("PRAGMA foreign_keys = ON")
        return raw

    def open(self):
        with self._lock:
            if not self.ready:
                self.path.parent.mkdir(parents=True, exist_ok=True)
                raw = self._connect()
                try:
                    raw.execute("PRAGMA journal_mode = WAL")
                    raw.executescript(translate_schema((ROOT / "schema.sql").read_text(encoding="utf-8")))
                    upgrade_lead_types(raw)
                finally:
                    raw.close()
                self.ready = True
        return True

    @contextmanager
    def connect(self):
        """One transaction: committed at the end, rolled back on error."""
        self.open()
        raw = self._connect()
        try:
            raw.execute("BEGIN IMMEDIATE")
            yield Connection(raw)
            raw.execute("COMMIT")
        except BaseException:
            if raw.in_transaction:
                raw.execute("ROLLBACK")
            raise
        finally:
            raw.close()

    def close(self):
        pass
