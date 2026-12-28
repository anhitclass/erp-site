"""Command-line tools. Run: python manage.py COMMAND

create-db      create the database named in .env, if it does not exist
init           create missing tables
create-admin   add an admin user (asks for the password)
summary        number of rows in every table
leads          recent leads
export         all leads to a CSV file
import-sqlite  copy data from a SQLite file (local use, or an older version) into PostgreSQL
"""
import argparse
import csv
import getpass
import json
import sqlite3
import sys

import psycopg
from psycopg import sql
from psycopg.types.json import Jsonb

import store
from admin import create_user, csv_safe, validate_new_user
from database import DatabaseUnavailable, conninfo_from_env, engine, explain, open_database
from sqlite_db import from_sqlite, sqlite_path


def create_db():
    if engine() == "sqlite":
        print("SQLite needs no setup. The file is created when the site starts.")
        return
    target = psycopg.conninfo.conninfo_to_dict(conninfo_from_env())["dbname"]
    try:
        with psycopg.connect(conninfo_from_env(dbname="postgres"), autocommit=True) as conn:
            if conn.execute("SELECT 1 FROM pg_database WHERE datname = %s", (target,)).fetchone():
                print(f"Database '{target}' already exists.")
                return
            conn.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(target)))
            print(f"Database '{target}' created.")
    except psycopg.errors.InsufficientPrivilege:
        sys.exit(f"This user may not create databases. Create '{target}' in your database viewer instead.")
    except psycopg.OperationalError as error:
        sys.exit(explain(error))


# In this order, so every row is copied after the row it refers to.
COPY_TABLES = ("leads", "erp_audits", "erp_blueprints", "contact_requests", "popup_signups", "demo_requests",
               "partnership_requests", "chat_sessions", "chat_messages", "website_events", "site_settings", "admin_users", "admin_activity")


def copy_current(database, old, existing):
    """Moves a local SQLite database of version 6 or 7 into an empty PostgreSQL database."""
    total = 0
    with database.connect() as db:
        if db.execute("SELECT 1 FROM leads LIMIT 1").fetchone():
            sys.exit("PostgreSQL already has leads. Copy into an empty database, so nothing is mixed up or doubled.")
        db.execute("DELETE FROM admin_users")
        db.execute("DELETE FROM site_settings")
        for table in COPY_TABLES:
            if table not in existing:  # version 6 has no demo or partnership tables
                continue
            rows = [{name: from_sqlite(name, row[name]) for name in row.keys()} for row in old.execute(f"SELECT * FROM {table}")]
            for row in rows:
                values = {k: Jsonb(v) if k in ("report", "payload", "value") else v for k, v in row.items()}
                db.execute(f"INSERT INTO {table} ({', '.join(values)}) OVERRIDING SYSTEM VALUE VALUES ({', '.join(['%s'] * len(values))})", list(values.values()))
            if rows and "id" in rows[0]:
                db.execute(f"SELECT setval(pg_get_serial_sequence('{table}', 'id'), (SELECT max(id) FROM {table}))")
            total += len(rows)
            print(f"{table}: {len(rows)}")
    print(f"Copied {total} rows. Admin sign-ins stay the same as in SQLite.")


def import_sqlite(database, path):
    """Copies leads, contact requests, chats and events. Skips data that was imported before."""
    if engine() == "sqlite":
        sys.exit("This copies SQLite data into PostgreSQL. Set DB_ENGINE=postgresql and the DB_ values in .env first.")
    try:
        old = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
        old.row_factory = sqlite3.Row
        tables = {row["name"] for row in old.execute("SELECT name FROM sqlite_master WHERE type = 'table'")}
    except sqlite3.OperationalError:
        sys.exit(f"Could not open {path}.")
    if "popup_signups" in tables:
        copy_current(database, old, tables)
        return
    done = {"leads": 0, "contacts": 0, "chats": 0, "events": 0}
    with database.connect() as db:
        if db.execute("SELECT 1 FROM site_settings WHERE key = 'sqlite_import'").fetchone():
            sys.exit("SQLite data was already imported into this database.")
        chat_leads = {}
        for row in old.execute("SELECT * FROM leads ORDER BY id"):
            p = {**json.loads(row["details_json"]), **{k: row[k] for k in ("company", "name", "email", "phone", "industry", "source")}}
            if row["lead_type"] == "chat":
                chat_leads[row["id"]] = store.insert_lead(db, "chat", p)
                lead_id = chat_leads[row["id"]]
            else:
                save, table = (store.save_audit, "erp_audits") if row["lead_type"] == "erp_audit" else (store.save_blueprint, "erp_blueprints")
                lead_id = save(SameTransaction(db), p)["leadId"]
                db.execute(f"UPDATE {table} SET created_at = %s WHERE lead_id = %s", (row["created_at"], lead_id))
            db.execute("UPDATE leads SET created_at = %s WHERE id = %s", (row["created_at"], lead_id))
            done["leads"] += 1
        for row in old.execute("SELECT * FROM contact_requests ORDER BY id"):
            lead_id = store.insert_lead(db, "contact", dict(row))
            db.execute("UPDATE leads SET created_at = %s WHERE id = %s", (row["created_at"], lead_id))
            db.execute("INSERT INTO contact_requests (lead_id, message, created_at) VALUES (%s, %s, %s)", (lead_id, row["message"], row["created_at"]))
            done["contacts"] += 1
        for row in old.execute("SELECT * FROM chat_sessions"):
            lead = json.loads(row["lead_json"])
            values = {column: store.clean(lead.get(key)) for key, column in store.CHAT_FIELDS.items()}
            values.update(session_id=row["session_id"], lead_id=chat_leads.get(row["lead_id"]), asked_field=row["asked_field"],
                          completed=bool(row["completed"]), created_at=row["created_at"], updated_at=row["updated_at"])
            names = list(values)
            db.execute(f"INSERT INTO chat_sessions ({', '.join(names)}) VALUES ({', '.join('%(' + n + ')s' for n in names)})", values)
            for m in old.execute("SELECT * FROM chat_messages WHERE session_id = ? ORDER BY id", (row["session_id"],)):
                db.execute("INSERT INTO chat_messages (session_id, role, message, created_at) VALUES (%s, %s, %s, %s)",
                           (m["session_id"], m["role"], m["message"], m["created_at"]))
            done["chats"] += 1
        for row in old.execute("SELECT * FROM website_events ORDER BY id"):
            db.execute("INSERT INTO website_events (event_name, payload, created_at) VALUES (%s, %s::jsonb, %s)",
                       (row["event_name"], row["payload_json"], row["created_at"]))
            done["events"] += 1
        db.execute("INSERT INTO site_settings (key, value) VALUES ('sqlite_import', %s::jsonb)", (json.dumps(done),))
    print("Imported:", ", ".join(f"{count} {name}" for name, count in done.items()))


class SameTransaction:
    """Lets the store functions reuse an open connection, so an import is all or nothing."""

    def __init__(self, db):
        self.db = db

    def connect(self):
        return self

    def __enter__(self):
        return self.db

    def __exit__(self, *args):
        return False


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("command", choices=["create-db", "init", "create-admin", "summary", "leads", "export", "import-sqlite"])
    parser.add_argument("path", nargs="?", default="", help="import-sqlite: SQLite file. export: output file")
    parser.add_argument("--limit", type=int, default=20, help="leads: number of recent records")
    args = parser.parse_args()

    if args.command == "create-db":
        create_db()
        return
    database = open_database()
    if not database.open():
        sys.exit(database.problem)
    try:
        if args.command == "init":
            print("Database is ready.")
        elif args.command == "create-admin":
            username = input("Username: ").strip()
            password = getpass.getpass("Password (at least 10 characters): ")
            problem = validate_new_user(username, password)
            if problem:
                sys.exit(problem)
            if getpass.getpass("Repeat password: ") != password:
                sys.exit("The passwords do not match.")
            try:
                with database.connect() as db:
                    create_user(db, username, password)
            except psycopg.errors.UniqueViolation:
                sys.exit("That username is already taken.")
            print(f"Admin '{username}' created. Sign in at /admin")
        elif args.command == "import-sqlite":
            import_sqlite(database, args.path or str(sqlite_path()))
        else:
            with database.connect() as db:
                if args.command == "summary":
                    for table in store.table_counts(db):
                        print(f"{table['name']}: {table['rows']}")
                elif args.command == "leads":
                    for row in store.list_records(db, "leads", {}, limit=max(1, min(args.limit, 1000)))["rows"]:
                        print(" | ".join(str(row[k]) for k in ("id", "lead_type", "status", "company", "name", "email", "phone", "created_at")))
                else:
                    rows = store.list_records(db, "leads", {}, everything=True)["rows"]
                    path = args.path or "leads_export.csv"
                    with open(path, "w", newline="", encoding="utf-8-sig") as file:
                        writer = csv.writer(file)
                        if rows:
                            writer.writerow(rows[0])
                            writer.writerows([csv_safe(value) for value in row.values()] for row in rows)
                    print(f"Exported {len(rows)} leads to {path}")
    except DatabaseUnavailable as error:
        sys.exit(str(error))
    finally:
        database.close()


if __name__ == "__main__":
    main()
