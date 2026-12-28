-- PostgreSQL schema. The server runs this file at every start; it only creates what is missing.
-- Every enquiry has one row in `leads`. The answers for each kind are in their own table, linked by lead_id.

CREATE TABLE IF NOT EXISTS leads (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lead_type   TEXT NOT NULL CHECK (lead_type IN ('erp_audit', 'erp_blueprint', 'chat', 'contact', 'popup', 'demo', 'partnership')),
    status      TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'won', 'lost')),
    company     TEXT NOT NULL DEFAULT '',
    name        TEXT NOT NULL DEFAULT '',
    email       TEXT NOT NULL DEFAULT '',
    phone       TEXT NOT NULL DEFAULT '',
    industry    TEXT NOT NULL DEFAULT '',
    source      TEXT NOT NULL DEFAULT '',
    notes       TEXT NOT NULL DEFAULT '',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_type ON leads (lead_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads (status);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads (lower(email));

-- ERP readiness audit: every answer, the score and the full report shown to the visitor.
CREATE TABLE IF NOT EXISTS erp_audits (
    id                   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lead_id              BIGINT NOT NULL UNIQUE REFERENCES leads(id) ON DELETE CASCADE,
    role                 TEXT NOT NULL DEFAULT '',
    current_system       TEXT NOT NULL DEFAULT '',
    problems             TEXT[] NOT NULL DEFAULT '{}',
    data_availability    TEXT NOT NULL DEFAULT '',
    workflow_dependency  TEXT NOT NULL DEFAULT '',
    employees            TEXT NOT NULL DEFAULT '',
    sites                TEXT NOT NULL DEFAULT '',
    timeline             TEXT NOT NULL DEFAULT '',
    priority             TEXT NOT NULL DEFAULT '',
    budget               TEXT NOT NULL DEFAULT '',
    decision_stage       TEXT NOT NULL DEFAULT '',
    readiness_score      INTEGER NOT NULL DEFAULT 0,
    maturity_level       TEXT NOT NULL DEFAULT '',
    report               JSONB NOT NULL DEFAULT '{}',
    created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_audits_created ON erp_audits (created_at DESC);

-- ERP blueprint: every answer and the generated plan.
CREATE TABLE IF NOT EXISTS erp_blueprints (
    id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lead_id           BIGINT NOT NULL UNIQUE REFERENCES leads(id) ON DELETE CASCADE,
    requirement_type  TEXT NOT NULL DEFAULT '',
    current_system    TEXT NOT NULL DEFAULT '',
    employees         TEXT NOT NULL DEFAULT '',
    sites             TEXT NOT NULL DEFAULT '',
    modules           TEXT[] NOT NULL DEFAULT '{}',
    problem           TEXT NOT NULL DEFAULT '',
    platforms         TEXT[] NOT NULL DEFAULT '{}',
    timeline          TEXT NOT NULL DEFAULT '',
    integrations      TEXT NOT NULL DEFAULT '',
    report            JSONB NOT NULL DEFAULT '{}',
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_blueprints_created ON erp_blueprints (created_at DESC);

-- Contact form.
CREATE TABLE IF NOT EXISTS contact_requests (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lead_id     BIGINT NOT NULL UNIQUE REFERENCES leads(id) ON DELETE CASCADE,
    message     TEXT NOT NULL DEFAULT '',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- "Book a demo call" form.
CREATE TABLE IF NOT EXISTS demo_requests (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lead_id     BIGINT NOT NULL UNIQUE REFERENCES leads(id) ON DELETE CASCADE,
    tools       TEXT[] NOT NULL DEFAULT '{}',
    headache    TEXT NOT NULL DEFAULT '',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- "Partnership evaluation" form.
CREATE TABLE IF NOT EXISTS partnership_requests (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lead_id     BIGINT NOT NULL UNIQUE REFERENCES leads(id) ON DELETE CASCADE,
    audience    TEXT NOT NULL DEFAULT '',
    idea        TEXT NOT NULL DEFAULT '',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Welcome popup: email and/or phone, and what the visitor wants to automate.
CREATE TABLE IF NOT EXISTS popup_signups (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lead_id     BIGINT NOT NULL UNIQUE REFERENCES leads(id) ON DELETE CASCADE,
    interest    TEXT NOT NULL DEFAULT '',
    consent     BOOLEAN NOT NULL DEFAULT false,
    visits      INTEGER NOT NULL DEFAULT 1,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Sophia: one row per conversation, saved from the first message even if the visitor leaves half way.
CREATE TABLE IF NOT EXISTS chat_sessions (
    session_id        TEXT PRIMARY KEY,
    lead_id           BIGINT REFERENCES leads(id) ON DELETE CASCADE,
    asked_field       TEXT NOT NULL DEFAULT 'requirementType',
    completed         BOOLEAN NOT NULL DEFAULT false,
    requirement_type  TEXT NOT NULL DEFAULT '',
    industry          TEXT NOT NULL DEFAULT '',
    problem           TEXT NOT NULL DEFAULT '',
    company           TEXT NOT NULL DEFAULT '',
    name              TEXT NOT NULL DEFAULT '',
    email             TEXT NOT NULL DEFAULT '',
    phone             TEXT NOT NULL DEFAULT '',
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_updated ON chat_sessions (updated_at DESC);

CREATE TABLE IF NOT EXISTS chat_messages (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    session_id  TEXT NOT NULL REFERENCES chat_sessions(session_id) ON DELETE CASCADE,
    role        TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    message     TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages (session_id, id);

-- Runs of the automation demo.
CREATE TABLE IF NOT EXISTS website_events (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    event_name  TEXT NOT NULL,
    payload     JSONB NOT NULL DEFAULT '{}',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_events_created ON website_events (created_at DESC);

-- Settings that can be changed from the admin panel.
CREATE TABLE IF NOT EXISTS site_settings (
    key         TEXT PRIMARY KEY,
    value       JSONB NOT NULL,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Admin panel. Passwords are stored only as scrypt hashes, session tokens only as SHA-256 hashes.
CREATE TABLE IF NOT EXISTS admin_users (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username       TEXT NOT NULL,
    password_hash  TEXT NOT NULL,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    last_login_at  TIMESTAMPTZ
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_admin_username ON admin_users (lower(username));

CREATE TABLE IF NOT EXISTS admin_sessions (
    token_hash  TEXT PRIMARY KEY,
    user_id     BIGINT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at  TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_activity (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username    TEXT NOT NULL,
    action      TEXT NOT NULL,
    detail      TEXT NOT NULL DEFAULT '',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
