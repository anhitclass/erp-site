"""Everything that is written to or read from the database."""
from collections import Counter
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from psycopg.types.json import Jsonb

from services import build_audit, build_blueprint, chat_reply

STATUSES = ("new", "contacted", "qualified", "won", "lost")

DEFAULT_POPUP = {
    "enabled": True,
    "delaySeconds": 2,
    "title": "See what AI can automate in your business",
    "text": "Tell us where to reach you. We will send three automation ideas for the work you choose.",
}


def clean(value, limit=2000):
    return str(value or "").strip()[:limit]


def insert_lead(db, lead_type, p):
    row = db.execute(
        """INSERT INTO leads (lead_type, company, name, email, phone, industry, source)
           VALUES (%s, %s, %s, %s, %s, %s, %s) RETURNING id""",
        (lead_type, clean(p.get("company")), clean(p.get("name")), clean(p.get("email")),
         clean(p.get("phone")), clean(p.get("industry")), clean(p.get("source")) or "Website"),
    ).fetchone()
    return row["id"]


def save_audit(database, p):
    result = build_audit(p)
    report = {key: value for key, value in result.items() if key != "lead"}
    with database.connect() as db:
        lead_id = insert_lead(db, "erp_audit", p)
        db.execute(
            """INSERT INTO erp_audits (lead_id, role, current_system, problems, data_availability, workflow_dependency,
                 employees, sites, timeline, priority, budget, decision_stage, readiness_score, maturity_level, report)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (lead_id, clean(p.get("role")), clean(p.get("currentSystem")), p.get("problems") or [],
             clean(p.get("dataAvailability")), clean(p.get("workflowDependency")), clean(p.get("employees")),
             clean(p.get("sites")), clean(p.get("timeline")), clean(p.get("priority")), clean(p.get("budget")),
             clean(p.get("decisionStage")), result["readinessScore"], result["maturityLevel"], Jsonb(report)),
        )
    return {**result, "leadId": lead_id}


def save_blueprint(database, p):
    result = build_blueprint(p)
    report = {key: value for key, value in result.items() if key != "lead"}
    with database.connect() as db:
        lead_id = insert_lead(db, "erp_blueprint", p)
        db.execute(
            """INSERT INTO erp_blueprints (lead_id, requirement_type, current_system, employees, sites, modules, problem,
                 platforms, timeline, integrations, report)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (lead_id, clean(p.get("requirementType")), clean(p.get("currentSystem")), clean(p.get("employees")),
             clean(p.get("sites")), p.get("modules") or [], clean(p.get("problem")), p.get("platforms") or [],
             clean(p.get("timeline")), clean(p.get("integrations")), Jsonb(report)),
        )
    return {**result, "leadId": lead_id}


def save_contact(database, p):
    with database.connect() as db:
        lead_id = insert_lead(db, "contact", p)
        row = db.execute(
            "INSERT INTO contact_requests (lead_id, message) VALUES (%s, %s) RETURNING id", (lead_id, clean(p.get("message")))
        ).fetchone()
    return row["id"]


def save_demo(database, p):
    with database.connect() as db:
        lead_id = insert_lead(db, "demo", p)
        db.execute(
            "INSERT INTO demo_requests (lead_id, tools, headache) VALUES (%s, %s, %s)",
            (lead_id, [clean(tool, 100) for tool in p.get("tools") or []], clean(p.get("headache"))),
        )
    return lead_id


def save_partnership(database, p):
    with database.connect() as db:
        lead_id = insert_lead(db, "partnership", p)
        db.execute(
            "INSERT INTO partnership_requests (lead_id, audience, idea) VALUES (%s, %s, %s)",
            (lead_id, clean(p.get("audience")), clean(p.get("idea"))),
        )
    return lead_id


def save_popup(database, p):
    """A visitor who signs up twice with the same email or phone updates the first entry."""
    email, phone, interest = clean(p.get("email")), clean(p.get("phone")), clean(p.get("interest"), 200)
    with database.connect() as db:
        db.execute("SELECT pg_advisory_xact_lock(727402)")
        found = db.execute(
            """SELECT id FROM leads WHERE lead_type = 'popup'
               AND ((%(email)s <> '' AND lower(email) = lower(%(email)s)) OR (%(phone)s <> '' AND phone = %(phone)s))
               ORDER BY id LIMIT 1""",
            {"email": email, "phone": phone},
        ).fetchone()
        if found:
            db.execute(
                """UPDATE leads SET email = COALESCE(NULLIF(%s, ''), email), phone = COALESCE(NULLIF(%s, ''), phone),
                   updated_at = now() WHERE id = %s""",
                (email, phone, found["id"]),
            )
            db.execute(
                "UPDATE popup_signups SET visits = visits + 1, interest = COALESCE(NULLIF(%s, ''), interest) WHERE lead_id = %s",
                (interest, found["id"]),
            )
            return found["id"]
        lead_id = insert_lead(db, "popup", {**p, "source": p.get("source") or "Website popup"})
        db.execute(
            "INSERT INTO popup_signups (lead_id, interest, consent) VALUES (%s, %s, %s)",
            (lead_id, interest, p.get("consent") is True),
        )
    return lead_id


def save_event(database, name, payload):
    with database.connect() as db:
        return db.execute(
            "INSERT INTO website_events (event_name, payload) VALUES (%s, %s) RETURNING id", (name, Jsonb(payload))
        ).fetchone()["id"]


# The chat logic in services.py uses these names; the table uses snake_case columns.
CHAT_FIELDS = {
    "requirementType": "requirement_type", "industry": "industry", "problems": "problem",
    "company": "company", "name": "name", "email": "email", "phone": "phone",
}


def save_chat(database, session_id, message):
    """The database owns the chat state; anything the browser claims about it is ignored."""
    with database.connect() as db:
        # Two messages from the same visitor are handled one after the other.
        db.execute("SELECT pg_advisory_xact_lock(hashtextextended(%s, 0))", (session_id,))
        row = db.execute("SELECT * FROM chat_sessions WHERE session_id = %s", (session_id,)).fetchone()
        lead = {key: row[column] for key, column in CHAT_FIELDS.items() if row[column]} if row else {}
        if row and row["completed"]:
            return {"reply": "Your requirement has already been recorded. Thank you.",
                    "nextField": "complete", "quickReplies": [], "completed": True, "lead": lead}
        result = chat_reply(row["asked_field"] if row else "requirementType", message, lead)
        lead = result["lead"]
        lead_id = None
        if result["completed"]:
            lead_id = insert_lead(db, "chat", {**lead, "source": "Sophia chat"})
            result["leadId"] = lead_id
        values = {column: clean(lead.get(key)) for key, column in CHAT_FIELDS.items()}
        values.update(session_id=session_id, lead_id=lead_id, asked_field=result["nextField"], completed=result["completed"])
        db.execute(
            """INSERT INTO chat_sessions (session_id, lead_id, asked_field, completed, requirement_type, industry, problem,
                 company, name, email, phone)
               VALUES (%(session_id)s, %(lead_id)s, %(asked_field)s, %(completed)s, %(requirement_type)s, %(industry)s,
                 %(problem)s, %(company)s, %(name)s, %(email)s, %(phone)s)
               ON CONFLICT (session_id) DO UPDATE SET lead_id = EXCLUDED.lead_id, asked_field = EXCLUDED.asked_field,
                 completed = EXCLUDED.completed, requirement_type = EXCLUDED.requirement_type, industry = EXCLUDED.industry,
                 problem = EXCLUDED.problem, company = EXCLUDED.company, name = EXCLUDED.name, email = EXCLUDED.email,
                 phone = EXCLUDED.phone, updated_at = now()""",
            values,
        )
        for role, text in (("user", message), ("assistant", result["reply"])):
            db.execute("INSERT INTO chat_messages (session_id, role, message) VALUES (%s, %s, %s)", (session_id, role, text))
    return result


def popup_settings(db):
    row = db.execute("SELECT value FROM site_settings WHERE key = 'popup'").fetchone()
    return {**DEFAULT_POPUP, **(row["value"] if row else {})}


# ---------------------------------------------------------------- Admin panel

LEAD = "l.company, l.name, l.email, l.phone, l.industry, l.status"
# Lists in the admin panel: the query, the columns searched, and the filters allowed.
LISTS = {
    "leads": {
        "sql": f"SELECT l.id AS lead_id, l.id, l.lead_type, {LEAD}, l.source, l.notes, l.created_at FROM leads l",
        "search": ("company", "name", "email", "phone", "industry", "notes"),
        "filters": ("lead_type", "status", "industry"),
    },
    "audits": {
        "sql": f"""SELECT a.id, a.lead_id, {LEAD}, a.readiness_score, a.maturity_level, a.problems, a.current_system,
                   a.data_availability, a.workflow_dependency, a.employees, a.sites, a.timeline, a.priority, a.budget,
                   a.decision_stage, a.role, a.created_at FROM erp_audits a JOIN leads l ON l.id = a.lead_id""",
        "search": ("company", "name", "email", "phone", "industry", "current_system"),
        "filters": ("status", "industry"),
    },
    "blueprints": {
        "sql": f"""SELECT b.id, b.lead_id, {LEAD}, b.requirement_type, b.modules, b.platforms, b.current_system, b.employees,
                   b.sites, b.timeline, b.problem, b.integrations, b.created_at
                   FROM erp_blueprints b JOIN leads l ON l.id = b.lead_id""",
        "search": ("company", "name", "email", "phone", "industry", "problem"),
        "filters": ("status", "industry"),
    },
    "demos": {
        "sql": f"""SELECT d.id, d.lead_id, {LEAD}, d.tools, d.headache, l.source, d.created_at
                   FROM demo_requests d JOIN leads l ON l.id = d.lead_id""",
        "search": ("company", "name", "email", "phone", "industry", "headache"),
        "filters": ("status", "industry"),
    },
    "partnerships": {
        "sql": f"""SELECT p.id, p.lead_id, {LEAD}, p.audience, p.idea, l.source, p.created_at
                   FROM partnership_requests p JOIN leads l ON l.id = p.lead_id""",
        "search": ("name", "email", "audience", "idea"),
        "filters": ("status",),
    },
    "contacts": {
        "sql": f"""SELECT c.id, c.lead_id, {LEAD}, c.message, l.source, c.created_at
                   FROM contact_requests c JOIN leads l ON l.id = c.lead_id""",
        "search": ("company", "name", "email", "phone", "industry", "message"),
        "filters": ("status", "industry"),
    },
    "signups": {
        "sql": """SELECT p.id, p.lead_id, l.email, l.phone, p.interest, p.consent, p.visits, l.status, l.source, p.created_at
                  FROM popup_signups p JOIN leads l ON l.id = p.lead_id""",
        "search": ("email", "phone", "interest"),
        "filters": ("status",),
    },
    "chats": {
        "sql": """SELECT s.session_id, s.session_id AS id, s.lead_id, s.name, s.company, s.email, s.phone, s.industry,
                  s.requirement_type, s.problem, s.completed,
                  (SELECT count(*) FROM chat_messages m WHERE m.session_id = s.session_id) AS messages,
                  s.created_at, s.updated_at FROM chat_sessions s""",
        "search": ("company", "name", "email", "phone", "industry", "problem"),
        "filters": ("completed",),
    },
    "events": {
        "sql": "SELECT id, event_name, payload, created_at FROM website_events",
        "search": ("event_name",),
        "filters": (),
    },
    "activity": {
        "sql": "SELECT id, username, action, detail, created_at FROM admin_activity",
        "search": ("username", "action", "detail"),
        "filters": (),
    },
}


def list_records(db, kind, params, limit=25, offset=0, everything=False):
    """`kind` and all column names come from LISTS; visitor input is only ever passed as a parameter."""
    spec = LISTS[kind]
    where, values = [], []
    query = clean(params.get("q"), 200)
    if query:
        escaped = query.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
        where.append("(" + " OR ".join(f"{column} ILIKE %s" for column in spec["search"]) + ")")
        values += [f"%{escaped}%"] * len(spec["search"])
    for column in spec["filters"]:
        value = clean(params.get(column), 200)
        if value:
            where.append(f"{column}::text = %s")
            values.append(value)
    clause = f" WHERE {' AND '.join(where)}" if where else ""
    base = f"FROM ({spec['sql']}) AS t{clause}"
    total = db.execute(f"SELECT count(*) AS n {base}", values).fetchone()["n"]
    page = "" if everything else " LIMIT %s OFFSET %s"
    rows = db.execute(f"SELECT * {base} ORDER BY created_at DESC, id DESC{page}", values + ([] if everything else [limit, offset])).fetchall()
    return {"total": total, "rows": rows}


def lead_detail(db, lead_id):
    lead = db.execute("SELECT * FROM leads WHERE id = %s", (lead_id,)).fetchone()
    if not lead:
        return None
    detail = {"lead": lead}
    for key, table in (("audit", "erp_audits"), ("blueprint", "erp_blueprints"), ("contact", "contact_requests"),
                       ("signup", "popup_signups"), ("demo", "demo_requests"), ("partnership", "partnership_requests")):
        detail[key] = db.execute(f"SELECT * FROM {table} WHERE lead_id = %s", (lead_id,)).fetchone()
    session = db.execute("SELECT session_id FROM chat_sessions WHERE lead_id = %s", (lead_id,)).fetchone()
    detail["chat"] = chat_detail(db, session["session_id"]) if session else None
    # Other enquiries from the same person.
    detail["related"] = db.execute(
        """SELECT id, lead_type, status, created_at FROM leads
           WHERE id <> %(id)s AND ((%(email)s <> '' AND lower(email) = lower(%(email)s)) OR (%(phone)s <> '' AND phone = %(phone)s))
           ORDER BY created_at DESC LIMIT 20""",
        {"id": lead_id, "email": lead["email"], "phone": lead["phone"]},
    ).fetchall()
    return detail


def chat_detail(db, session_id):
    session = db.execute("SELECT * FROM chat_sessions WHERE session_id = %s", (session_id,)).fetchone()
    if not session:
        return None
    messages = db.execute(
        "SELECT id, role, message, created_at FROM chat_messages WHERE session_id = %s ORDER BY id", (session_id,)
    ).fetchall()
    return {"session": session, "messages": messages}


def overview(db, zone):
    totals = db.execute(
        """SELECT count(*) AS leads,
             count(*) FILTER (WHERE status = 'new') AS new,
             count(*) FILTER (WHERE created_at >= now() - interval '7 days') AS week,
             count(*) FILTER (WHERE created_at >= now() - interval '14 days' AND created_at < now() - interval '7 days') AS previous_week
           FROM leads"""
    ).fetchone()
    chats = db.execute("SELECT count(*) AS total, count(*) FILTER (WHERE completed) AS finished FROM chat_sessions").fetchone()
    audits = db.execute("SELECT count(*) AS total, round(avg(readiness_score)) AS average FROM erp_audits").fetchone()
    # Counted here rather than in SQL, so the days follow the office time zone in either database.
    local = ZoneInfo(zone)
    today = datetime.now(local).date()
    per_day = Counter(
        (moment if isinstance(moment, datetime) else datetime.fromisoformat(moment.replace("Z", "+00:00"))).astimezone(local).date()
        for moment in (row["created_at"] for row in db.execute("SELECT created_at FROM leads WHERE created_at >= now() - interval '31 days'").fetchall())
    )
    days = [today - timedelta(days=back) for back in range(29, -1, -1)]
    daily = [{"day": day.isoformat(), "count": per_day[day]} for day in days]
    group = "SELECT {0} AS label, count(*) AS count FROM leads {1} GROUP BY {0} ORDER BY count(*) DESC, {0} LIMIT 8"
    return {
        "totals": totals,
        "chats": {"total": chats["total"], "completed": chats["finished"]},
        "audits": {"total": audits["total"], "average": int(audits["average"]) if audits["average"] is not None else None},
        "daily": daily,
        "byType": db.execute(group.format("lead_type", "")).fetchall(),
        "byIndustry": db.execute(group.format("industry", "WHERE industry <> ''")).fetchall(),
        "byStatus": db.execute(group.format("status", "")).fetchall(),
        "latest": list_records(db, "leads", {}, limit=6)["rows"],
    }


# Tables that can be browsed in the panel. Password hashes and session tokens are never included.
TABLES = {
    "leads": "*", "erp_audits": "*", "erp_blueprints": "*", "contact_requests": "*", "popup_signups": "*",
    "demo_requests": "*", "partnership_requests": "*",
    "chat_sessions": "*", "chat_messages": "*", "website_events": "*", "site_settings": "*", "admin_activity": "*",
    "admin_users": "id, username, created_at, last_login_at",
}


def table_counts(db):
    return [{"name": name, "rows": db.execute(f"SELECT count(*) AS n FROM {name}").fetchone()["n"]} for name in TABLES]


def table_rows(db, name, limit, offset):
    order = {"chat_sessions": "updated_at", "site_settings": "key"}.get(name, "id")
    cursor = db.execute(f"SELECT {TABLES[name]} FROM {name} ORDER BY {order} DESC LIMIT %s OFFSET %s", (limit, offset))
    rows = cursor.fetchall()
    return {
        "columns": [column.name for column in cursor.description],
        "rows": rows,
        "total": db.execute(f"SELECT count(*) AS n FROM {name}").fetchone()["n"],
    }


def log_activity(db, username, action, detail=""):
    db.execute("INSERT INTO admin_activity (username, action, detail) VALUES (%s, %s, %s)", (username, action, detail))
