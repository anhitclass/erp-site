"""API tests. They run on a temporary SQLite file, and also on PostgreSQL when it is reachable.

PostgreSQL uses the credentials in .env (or TEST_DATABASE_URL) in a separate schema called erp_test,
which is dropped afterwards. Your own tables are never touched.
"""
import os
import sqlite3
import tempfile
import unittest

import psycopg
from fastapi.testclient import TestClient
from psycopg.conninfo import make_conninfo

from admin import check_password, create_user, csv_safe, hash_password
from app import FRONTEND_DIST, create_app
from database import Database, conninfo_from_env
from services import parse_contact
from sqlite_db import SQLiteDatabase

BASE = os.getenv("TEST_DATABASE_URL") or conninfo_from_env()
try:
    with psycopg.connect(BASE):
        SKIP = ""
except psycopg.OperationalError:
    SKIP = "PostgreSQL is not reachable; set the DB_ values in .env to run these tests"

PASSWORD = "correct-horse-battery"


class SQLiteTests(unittest.TestCase):
    """Every test runs on SQLite here, and again on PostgreSQL in the class at the end."""

    engine = "sqlite"

    def make_database(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        return SQLiteDatabase(f"{folder.name}/site.sqlite3")

    def setUp(self):
        self.database = self.make_database()
        self.client_context = TestClient(create_app(self.database))
        self.client = self.client_context.__enter__()

    def tearDown(self):
        self.client_context.__exit__(None, None, None)

    def rows(self, table):
        return self.one(f"SELECT COUNT(*) AS n FROM {table}")["n"]

    def one(self, query):
        with self.database.connect() as db:
            return db.execute(query).fetchone()

    def sign_in(self):
        with self.database.connect() as db:
            create_user(db, "owner", PASSWORD)
        r = self.client.post("/api/admin/login", json={"username": "Owner", "password": PASSWORD})
        self.assertEqual(r.status_code, 200, r.text)

    def chat(self, message, session="chat_123_abcd", **extra):
        return self.client.post('/api/chat', json={'sessionId': session, 'message': message, **extra})

    def test_frontend_and_health(self):
        self.assertEqual(self.client.get('/api/health').json()['database'], self.engine)
        r = self.client.get('/')
        self.assertEqual(r.status_code, 200)
        self.assertIn('text/html', r.headers['content-type'])
        # Before the npm build, the backend explains how to build the frontend.
        # After the build, the Vite HTML loads the React root instead.
        if (FRONTEND_DIST / 'index.html').exists():
            self.assertIn('data-form="demo"', r.text)
            self.assertIn('data-form="partnership"', r.text)
            self.assertEqual(self.client.get('/assets/xerp-manufacturing-showcase.png').status_code, 200)
        else:
            self.assertIn('npm run build', r.text)

    def test_security_and_cache_headers(self):
        r = self.client.get('/api/health')
        self.assertEqual(r.headers['x-content-type-options'], 'nosniff')
        self.assertEqual(r.headers['x-frame-options'], 'SAMEORIGIN')
        self.assertEqual(r.headers['cache-control'], 'no-store')

    def test_audit_scoring_and_sql_write(self):
        payload = {
            'company': 'Test Garments', 'name': 'Test User', 'email': 'test@example.org',
            'industry': 'Garments & Apparel', 'priority': 'High',
            'currentSystem': 'Existing ERP but many manual gaps',
            'dataAvailability': 'Centralized and mostly reliable',
            'workflowDependency': 'Processes are documented and standardized',
            'problems': ['Production planning / WIP', 'Quality / inspection'],
        }
        r = self.client.post('/api/erp-audit', json=payload)
        self.assertEqual(r.status_code, 200, r.text)
        data = r.json()
        self.assertEqual(data['readinessScore'], 92)
        self.assertEqual(data['recommendedModules'][0]['name'], 'Production Planning & WIP')
        self.assertEqual(data['recommendedModules'][1]['name'], 'Quality & Inspection')
        self.assertIn('production planning and WIP', data['recommendedModules'][0]['reason'])
        self.assertEqual(self.rows('leads'), 1)
        self.assertEqual(self.one('SELECT company FROM leads')['company'], 'Test Garments')
        audit = self.one('SELECT * FROM erp_audits')
        self.assertEqual(audit['problems'], payload['problems'])
        self.assertEqual(audit['readiness_score'], 92)
        self.assertEqual(audit['data_availability'], payload['dataAvailability'])
        self.assertIn('roadmap', audit['report'])

    def test_blueprint_build_and_sql_write(self):
        payload = {
            'company': 'Demo Enterprise', 'name': 'Client', 'email': 'client@example.org',
            'requirementType': 'Improve existing ERP', 'industry': 'Manufacturing',
            'modules': ['Production Planning', 'Quality & Inspection'],
            'platforms': ['Web ERP', 'Workflow Automation'], 'timeline': '1-3 months',
        }
        r = self.client.post('/api/erp-blueprint', json=payload)
        self.assertEqual(r.status_code, 200, r.text)
        data = r.json()
        self.assertEqual(data['temperature'], 'Hot')
        self.assertIn('Python-based workflow automation layer', data['architecture'])
        self.assertEqual(data['priorityModules'], payload['modules'])
        self.assertEqual(self.one('SELECT modules FROM erp_blueprints')['modules'], payload['modules'])
        self.assertEqual(self.rows('leads'), 1)

    def test_chat_full_flow_persists_session_messages_and_lead(self):
        msgs = ['I need a new ERP', 'Manufacturing', 'Production planning', 'Acme Co', 'Sam', 'sam@example.org']
        for index, msg in enumerate(msgs):
            # An incorrect askedField from the client must NOT skip any step.
            r = self.chat(msg, askedField='contact', lead={'company': 'Hacked'})
            self.assertEqual(r.status_code, 200, r.text)
            data = r.json()
            self.assertEqual(data['completed'], index == 5)
        self.assertEqual(data['lead']['company'], 'Acme Co')
        self.assertEqual(data['lead']['email'], 'sam@example.org')
        self.assertEqual(self.rows('chat_sessions'), 1)
        self.assertEqual(self.rows('chat_messages'), 12)
        session = self.one('SELECT * FROM chat_sessions')
        self.assertEqual((session['industry'], session['problem'], session['email']), ('Manufacturing', 'Production planning', 'sam@example.org'))
        self.assertEqual(self.rows('leads'), 1)
        # Reposts after completion must not create a second lead.
        done = self.chat('again')
        self.assertTrue(done.json()['completed'])
        self.assertEqual(self.rows('leads'), 1)

    def test_chat_asks_again_for_an_unusable_contact(self):
        for msg in ['I need a new ERP', 'Manufacturing', 'Production planning', 'Acme Co', 'Sam']:
            self.assertEqual(self.chat(msg).status_code, 200)
        retry = self.chat('later').json()
        self.assertFalse(retry['completed'])
        self.assertEqual(retry['nextField'], 'contact')
        self.assertEqual(self.rows('leads'), 0)
        done = self.chat('+91 98765-43210').json()
        self.assertTrue(done['completed'])
        self.assertEqual(done['lead']['phone'], '+91 98765-43210')
        self.assertEqual(self.rows('leads'), 1)

    def test_contact_parsing(self):
        self.assertEqual(parse_contact('a.b@acme-corp.com'), ('email', 'a.b@acme-corp.com'))
        self.assertEqual(parse_contact('(022) 4000 1234')[0], 'phone')
        self.assertIsNone(parse_contact('12345')[0])
        self.assertIsNone(parse_contact('call me tomorrow')[0])

    def test_invalid_input_does_not_get_written(self):
        r = self.client.post('/api/erp-audit', json={'company': 'A', 'name': 'B', 'email': 'not email'})
        self.assertEqual(r.status_code, 400)
        self.assertIn('error', r.json())
        self.assertEqual(self.rows('leads'), 0)
        r = self.chat('x', session='bad session !')
        self.assertEqual(r.status_code, 400)
        self.assertEqual(self.rows('chat_sessions'), 0)
        r = self.client.post('/api/erp-blueprint', content='hi', headers={'content-type': 'text/plain'})
        self.assertEqual(r.status_code, 415)

    def test_contact_form_storage(self):
        payload = {
            'company': 'Example Industries', 'name': 'Alex', 'email': 'alex@example.org',
            'phone': '+91 9999999999', 'industry': 'Manufacturing',
            'message': 'ERP and inventory automation', 'source': 'website',
        }
        response = self.client.post('/api/contact', json=payload)
        self.assertEqual(response.status_code, 200, response.text)
        self.assertTrue(response.json()['ok'])
        self.assertEqual(self.rows('contact_requests'), 1)
        row = self.one('SELECT l.company, c.message FROM contact_requests c JOIN leads l ON l.id = c.lead_id')
        self.assertEqual(row['company'], payload['company'])
        self.assertEqual(row['message'], payload['message'])
        bad = self.client.post('/api/contact', json={**payload, 'email': 'invalid'})
        self.assertEqual(bad.status_code, 400)
        self.assertEqual(self.rows('contact_requests'), 1)

    def test_demo_form_storage(self):
        payload = {'name': 'Alex', 'email': 'alex@example.org', 'phone': '+91 98765 43210', 'company': 'Example Knits',
                   'industry': 'Garment / Factory', 'tools': ['Tally', 'WhatsApp'], 'headache': 'Order status is in three groups',
                   'source': 'Demo call form'}
        self.assertEqual(self.client.post('/api/demo', json=payload).status_code, 200)
        row = self.one('SELECT l.*, d.tools, d.headache FROM demo_requests d JOIN leads l ON l.id = d.lead_id')
        for key, value in payload.items():
            self.assertEqual(row[key], value, key)
        self.assertEqual(row['lead_type'], 'demo')
        # Company and phone are optional. Name, email, phone and tools are checked.
        self.assertEqual(self.client.post('/api/demo', json={'name': 'B', 'email': 'b@example.org'}).status_code, 200)
        for change in ({'name': ' '}, {'email': 'bad'}, {'phone': '12'}, {'tools': 'Tally'}, {'headache': 'x' * 1201}):
            self.assertEqual(self.client.post('/api/demo', json={**payload, **change}).status_code, 400, change)
        self.assertEqual(self.rows('demo_requests'), 2)
        self.assertEqual(self.rows('leads'), 2)

    def test_partnership_form_storage(self):
        payload = {'name': 'Riya', 'email': 'riya@example.org', 'audience': 'Garment owners', 'idea': 'A webinar'}
        self.assertEqual(self.client.post('/api/partnership', json=payload).status_code, 200)
        row = self.one('SELECT l.lead_type, l.name, l.email, p.audience, p.idea FROM partnership_requests p JOIN leads l ON l.id = p.lead_id')
        self.assertEqual(row, {'lead_type': 'partnership', **payload})
        for change in ({'name': ''}, {'email': 'bad'}, {'audience': 'x' * 501}, {'idea': 'x' * 2001}):
            self.assertEqual(self.client.post('/api/partnership', json={**payload, **change}).status_code, 400, change)
        self.assertEqual(self.rows('partnership_requests'), 1)

    def test_new_forms_in_the_admin_panel(self):
        self.client.post('/api/demo', json={'name': 'Alex', 'email': 'a@example.org', 'tools': ['Tally', 'UPI'], 'headache': 'Late reports'})
        self.client.post('/api/partnership', json={'name': 'Riya', 'email': 'r@example.org', 'idea': 'A webinar'})
        self.sign_in()
        self.assertEqual(self.client.get('/api/admin/list/demos?q=late').json()['rows'][0]['tools'], ['Tally', 'UPI'])
        partner = self.client.get('/api/admin/list/partnerships').json()['rows'][0]
        self.assertEqual(self.client.get(f"/api/admin/leads/{partner['lead_id']}").json()['partnership']['idea'], 'A webinar')
        self.assertIn('Tally, UPI', self.client.get('/api/admin/export/demos.csv').text)
        self.assertEqual(self.client.delete(f"/api/admin/leads/{partner['lead_id']}").status_code, 200)
        self.assertEqual(self.rows('partnership_requests'), 0)

    def test_version_6_database_is_upgraded_without_losing_data(self):
        self.client.post('/api/contact', json={'company': 'Old Co', 'name': 'Old', 'email': 'old@example.org', 'message': 'Keep me'})
        for _ in range(2):
            self.client.post('/api/popup', json={'email': f'p{_}@example.org', 'consent': True})
        self.make_version_6()
        with self.assertRaises(Exception):
            with self.database.connect() as db:
                db.execute("INSERT INTO leads (lead_type) VALUES ('demo')")
        database = self.reopen()
        with TestClient(create_app(database)) as client:
            self.assertEqual(client.post('/api/demo', json={'name': 'New', 'email': 'new@example.org'}).status_code, 200)
            with database.connect() as db:
                rows = db.execute('SELECT l.id, l.name, c.message FROM leads l LEFT JOIN contact_requests c ON c.lead_id = l.id ORDER BY l.id').fetchall()
                self.assertEqual((rows[0]['name'], rows[0]['message']), ('Old', 'Keep me'))
                self.assertEqual(rows[-1]['name'], 'New')
                self.assertGreater(rows[-1]['id'], 3)
                self.assertEqual(db.execute('SELECT count(*) AS n FROM popup_signups').fetchone()['n'], 1)
                db.execute('DELETE FROM leads WHERE id = %s', (rows[0]['id'],))
                self.assertEqual(db.execute('SELECT count(*) AS n FROM contact_requests').fetchone()['n'], 0)
        with self.assertRaises(Exception):
            with self.database.connect() as db:
                db.execute("INSERT INTO leads (lead_type) VALUES ('other')")

    def make_version_6(self):
        """Rebuilds the leads table with the version 6 rule, and removes the newest lead so its id must not come back."""
        raw = sqlite3.connect(self.database.path, isolation_level=None)
        sql = raw.execute("SELECT sql FROM sqlite_master WHERE name = 'leads'").fetchone()[0]
        raw.executescript('DELETE FROM popup_signups WHERE lead_id = 3; DELETE FROM leads WHERE id = 3;'
                          'DROP TABLE demo_requests; DROP TABLE partnership_requests; CREATE TABLE keep AS SELECT * FROM leads; DROP TABLE leads;'
                          + sql.replace(", 'demo', 'partnership'", '') + '; INSERT INTO leads SELECT * FROM keep; DROP TABLE keep;'
                          "UPDATE sqlite_sequence SET seq = 3 WHERE name = 'leads'")
        raw.close()

    def reopen(self):
        return SQLiteDatabase(self.database.path)

    def test_optional_event_endpoint(self):
        result = self.client.post('/api/automation', json={'event': 'contact_form', 'payload': {'note': 'call back'}})
        self.assertEqual(result.status_code, 200)
        self.assertEqual(result.json()['event'], 'contact_form')
        self.assertEqual(self.rows('website_events'), 1)

    def test_event_payload_is_validated(self):
        not_object = self.client.post('/api/automation', json={'event': 'demo', 'payload': ['a', 'b']})
        self.assertEqual(not_object.status_code, 400)
        too_big = self.client.post('/api/automation', json={'event': 'demo', 'payload': {'note': 'x' * 5000}})
        self.assertEqual(too_big.status_code, 413)
        self.assertEqual(self.rows('website_events'), 0)

    def test_unfinished_chat_is_saved(self):
        self.chat('I need a new ERP')
        self.chat('Education')
        session = self.one('SELECT * FROM chat_sessions')
        self.assertFalse(session['completed'])
        self.assertEqual(session['industry'], 'Education')
        self.assertEqual(self.rows('chat_messages'), 4)

    def test_popup(self):
        post = lambda **data: self.client.post('/api/popup', json=data)
        self.assertEqual(post(consent=True).status_code, 400)
        self.assertEqual(post(email='bad', consent=True).status_code, 400)
        self.assertEqual(post(phone='12', consent=True).status_code, 400)
        self.assertEqual(post(email='a@b.co').status_code, 400)
        self.assertEqual(post(email='a@b.co', interest='Approvals', consent=True).status_code, 200)
        # The same person again updates the first entry.
        self.assertEqual(post(email='A@B.co', phone='+91 98765 43210', consent=True).status_code, 200)
        self.assertEqual(self.rows('leads'), 1)
        self.assertEqual(self.one('SELECT visits FROM popup_signups')['visits'], 2)
        self.assertEqual(self.one('SELECT phone FROM leads')['phone'], '+91 98765 43210')

    def test_unsupported_character_is_refused(self):
        self.assertEqual(self.chat('a\x00b').status_code, 400)

    def test_admin_needs_a_session(self):
        for path in ('me', 'overview', 'list/leads', 'export/leads.csv', 'leads/1', 'tables', 'tables/leads', 'settings', 'chats/x'):
            self.assertEqual(self.client.get(f'/api/admin/{path}').status_code, 401, path)
        self.assertEqual(self.client.delete('/api/admin/leads/1').status_code, 401)
        self.assertEqual(self.client.post('/api/admin/users', json={}).status_code, 401)
        self.assertEqual(self.client.post('/api/admin/login', json={'username': 'x', 'password': 'y'}).status_code, 401)

    def test_admin_login_and_leads(self):
        self.client.post('/api/contact', json={'company': '=cmd()', 'name': 'Alex', 'email': 'alex@example.org', 'message': 'Hi'})
        for msg in ['I need a new ERP', 'Education', 'Fees', 'Green School', 'Sam', 'alex@example.org']:
            self.chat(msg)
        self.sign_in()
        cookie = self.client.post('/api/admin/login', json={'username': 'owner', 'password': PASSWORD}).headers['set-cookie'].lower()
        self.assertIn('httponly', cookie)
        self.assertIn('samesite=strict', cookie)

        data = self.client.get('/api/admin/list/leads').json()
        self.assertEqual(data['total'], 2)
        self.assertEqual(self.client.get('/api/admin/list/leads?q=green').json()['total'], 1)
        self.assertEqual(self.client.get('/api/admin/list/leads?q=%25').json()['total'], 0)
        self.assertEqual(self.client.get('/api/admin/list/leads?lead_type=contact').json()['total'], 1)
        self.assertEqual(self.client.get('/api/admin/list/chats?completed=true').json()['total'], 1)
        self.assertEqual(self.client.get('/api/admin/list/admin_users').status_code, 404)

        chat_lead = next(row for row in data['rows'] if row['lead_type'] == 'chat')
        detail = self.client.get(f"/api/admin/leads/{chat_lead['id']}").json()
        self.assertEqual(len(detail['chat']['messages']), 12)
        self.assertEqual(len(detail['related']), 1)
        saved = self.client.patch(f"/api/admin/leads/{chat_lead['id']}", json={'status': 'qualified', 'notes': 'Call Monday'}).json()
        self.assertEqual((saved['lead']['status'], saved['lead']['notes']), ('qualified', 'Call Monday'))
        self.assertEqual(self.client.patch(f"/api/admin/leads/{chat_lead['id']}", json={'status': 'x'}).status_code, 400)

        self.assertIn("'=cmd()", self.client.get('/api/admin/export/leads.csv').text)
        overview = self.client.get('/api/admin/overview').json()
        self.assertEqual(overview['totals']['leads'], 2)
        self.assertIs(type(overview['chats']['completed']), int)
        self.assertEqual(overview['chats'], {'total': 1, 'completed': 1})
        self.assertEqual(len(overview['daily']), 30)
        self.assertEqual(overview['daily'][-1]['count'], 2)

        # Deleting a lead removes its conversation too.
        self.assertEqual(self.client.delete(f"/api/admin/leads/{chat_lead['id']}").status_code, 200)
        self.assertEqual((self.rows('chat_sessions'), self.rows('chat_messages'), self.rows('leads')), (0, 0, 1))
        self.client.post('/api/admin/logout')
        self.assertEqual(self.client.get('/api/admin/me').status_code, 401)

    def test_admin_tables_never_show_secrets(self):
        self.sign_in()
        names = {t['name'] for t in self.client.get('/api/admin/tables').json()['tables']}
        self.assertNotIn('admin_sessions', names)
        for name in names:
            self.assertEqual(self.client.get(f'/api/admin/tables/{name}').status_code, 200, name)
        self.assertNotIn('password_hash', self.client.get('/api/admin/tables/admin_users').text)
        self.assertEqual(self.client.get('/api/admin/tables/admin_sessions').status_code, 404)

    def test_admin_settings_and_users(self):
        self.sign_in()
        popup = {'enabled': False, 'delaySeconds': 5, 'title': 'Hello', 'text': 'Text'}
        self.assertEqual(self.client.put('/api/admin/settings/popup', json=popup).status_code, 200)
        self.assertEqual(self.client.get('/api/site-config').json()['popup'], popup)
        self.assertEqual(self.client.put('/api/admin/settings/popup', json={**popup, 'title': ''}).status_code, 400)
        self.assertEqual(self.client.post('/api/admin/users', json={'username': 'second', 'password': 'short'}).status_code, 400)
        self.assertEqual(self.client.post('/api/admin/users', json={'username': 'second', 'password': PASSWORD}).status_code, 200)
        self.assertEqual(self.client.post('/api/admin/users', json={'username': 'SECOND', 'password': PASSWORD}).status_code, 409)
        users = self.client.get('/api/admin/settings').json()['users']
        self.assertEqual(self.client.delete(f"/api/admin/users/{users[0]['id']}").status_code, 400)
        self.assertEqual(self.client.delete(f"/api/admin/users/{users[1]['id']}").status_code, 200)
        bad = self.client.post('/api/admin/password', json={'currentPassword': 'nope', 'newPassword': 'another-password'})
        self.assertEqual(bad.status_code, 400)
        good = self.client.post('/api/admin/password', json={'currentPassword': PASSWORD, 'newPassword': 'another-password'})
        self.assertEqual(good.status_code, 200)

    def test_repeated_wrong_passwords_are_blocked(self):
        self.sign_in()
        for _ in range(8):
            self.assertEqual(self.client.post('/api/admin/login', json={'username': 'owner', 'password': 'wrong'}).status_code, 401)
        self.assertEqual(self.client.post('/api/admin/login', json={'username': 'owner', 'password': PASSWORD}).status_code, 429)


@unittest.skipIf(SKIP, SKIP)
class PostgreSQLTests(SQLiteTests):
    engine = "postgresql"

    def make_database(self):
        def reset(create):
            with psycopg.connect(BASE, autocommit=True) as conn:
                conn.execute("DROP SCHEMA IF EXISTS erp_test CASCADE")
                if create:
                    conn.execute("CREATE SCHEMA erp_test")

        reset(True)
        self.addCleanup(reset, False)
        return Database(make_conninfo(BASE, options="-c search_path=erp_test"))

    def make_version_6(self):
        with self.database.connect() as db:
            db.execute('DELETE FROM leads WHERE id = 3')
            db.execute('DROP TABLE demo_requests')
            db.execute('DROP TABLE partnership_requests')
            db.execute('ALTER TABLE leads DROP CONSTRAINT leads_lead_type_check')
            db.execute("ALTER TABLE leads ADD CONSTRAINT leads_lead_type_check CHECK (lead_type IN ('erp_audit', 'erp_blueprint', 'chat', 'contact', 'popup'))")

    def reopen(self):
        return Database(self.database.conninfo)


class WithoutDatabaseTests(unittest.TestCase):
    def test_site_opens_and_forms_explain_when_the_database_is_down(self):
        database = Database("host=127.0.0.1 port=1 dbname=x user=x connect_timeout=1")
        with TestClient(create_app(database)) as client:
            self.assertEqual(client.get('/').status_code, 200)
            self.assertFalse(client.get('/api/site-config').json()['popup']['enabled'])
            r = client.post('/api/chat', json={'sessionId': 'a', 'message': 'hi'})
            self.assertEqual(r.status_code, 503)
            self.assertNotIn('DB_', r.json()['error'])
            self.assertIn('.env', client.post('/api/admin/login', json={'username': 'a', 'password': 'b'}).json()['error'])


class HelperTests(unittest.TestCase):
    def test_passwords(self):
        stored = hash_password(PASSWORD)
        self.assertNotIn(PASSWORD, stored)
        self.assertTrue(check_password(PASSWORD, stored))
        self.assertFalse(check_password('other', stored))

    def test_csv_export_neutralizes_formulas(self):
        self.assertEqual(csv_safe('=HYPERLINK("x")'), '\'=HYPERLINK("x")')
        self.assertEqual(csv_safe('Acme'), 'Acme')
        self.assertEqual(csv_safe(None), '')


if __name__ == '__main__':
    unittest.main()
