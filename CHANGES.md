# What changed in version 6.1

- `DB_ENGINE=sqlite` in `.env` runs everything locally without PostgreSQL. `python manage.py import-sqlite` moves that data to PostgreSQL later.

# What changed in version 6

- PostgreSQL instead of SQLite, with credentials in `.env`. Every audit answer, blueprint, chat message, contact request and popup signup has its own columns, so it is readable in any database viewer.
- Unfinished Sophia chats are saved too.
- Admin panel at `/admin`: overview, leads with status and notes, chats, audits, blueprints, exports, raw tables, popup settings and admin users.
- Welcome popup that collects an email or WhatsApp number. Text, delay and on/off are set in the admin panel.
- New AI section that shows how a message becomes finished work, with four examples.
- Sophia has a portrait. Replace `frontend/public/assets/sophia.webp` to use another picture.
- Line plan redesigned: one colour per style, garment icons, live totals and a suggested fix visitors can apply.
- `python manage.py import-sqlite` copies data from older versions.

# What changed in version 5

- Much lighter animation. The hero went from 532 draw calls per frame to between 28 and 91, lowers its quality by itself on slow computers, and has a pause button.
- Five industry scenes in the hero: garments, factory, warehouse, delivery and school. Each has a problem visitors can cause and the ERP's response.
- One simple font, Inter, everywhere.
- Calmer, richer colours: deep navy, royal blue and brass gold.
- Industries now lists what the ERP covers for each one, including schools.
- Our work shows three projects with sharp redrawn screens. CharacterBazaar is removed. Buyer names and a company logo are removed from the full-size screenshots.
- Budget options in the audit use plain figures. Stored values are unchanged.

# What changed in version 4

- New theme: cobalt as the brand colour, gold for the connecting thread, mint for running, coral for attention. All colours, type and spacing are in `frontend/src/styles/tokens.css`.
- New hero: a live 3D garment factory. Visitors can stop a sewing line and watch work move to the other two.
- Sophia is now an animated spool of thread that blinks and follows the pointer. The questions she asks and the API are unchanged.
- Twelve matching 3D pictures for Solutions, Industries and Sophia, and Phosphor duotone icons everywhere else, including the choices in the blueprint and audit.
- Industries is now a row of panels that open. The automation demo lights up each step as the rule runs. Our work has tabs above a wide preview. Process is drawn as one thread.
- Line plan moved out of the hero into its own section.
- Backend, API routes, database and stored field values are unchanged. All 13 API tests pass.

# What changed in version 3

## Design and layout
- New visual system: teal and white kept as the brand, safety yellow used only for things that need attention (behind plan, low stock, demo mode). One typeface, Archivo, with wide letterforms for headlines. Self-hosted, so no Google Fonts request.
- Hero shows an example production line plan (lines, styles, progress, a line running behind and the automation alert it triggers) in place of a generic dashboard.
- Sections separated by thin rules instead of floating cards, left-aligned text, fewer decorative effects, no scroll-in animations. Motion is used only when someone clicks something.
- New page order: Solutions, Industries, Automation, Sophia, Our work, ERP blueprint, Readiness audit, Process, Business case, Reviews, Contact.
- The old "Platform" tour and "Projects" sections showed the same four projects twice. They are now one "Our work" section with tabs, keeping all the project details.
- Clearer copy written from the customer's side, with no dash clean-up step that changed text.
- Portfolio images served as WebP (around 90% smaller), with the original PNGs kept for "Open full image".
- Responsive down to small phones, with visible keyboard focus, reduced-motion support and contrast checked against WCAG AA.

## Code
- The 500-line `legacy/initializeSite.js` DOM script is gone. The audit, blueprint, project tabs and Sophia chat are now normal React components with state.
- All copy lives in `frontend/src/content.js`. Colours, type and spacing live in `frontend/src/styles/tokens.css`.
- 130 KB of layered CSS replaced by about 42 KB in six organised files.
- The JavaScript bundle went from a 2 MB fallback build to 313 KB (96 KB gzipped) with a normal Vite build. SweetAlert2 was removed; messages now appear inline next to the form.

## Fixes
- "Save as PDF" printed blank pages for both reports. Each report now prints on its own, with the brand at the top.
- On-screen text no longer changes what people typed (for example `98765-43210` was shown as `98765 to 43210`).
- Pressing Enter on an earlier step now moves to the next step instead of submitting the whole form.
- Sophia asks again if the contact is not a valid email or phone number, instead of saving "later" as a phone number.
- "Discuss with Sophia" no longer drops its message into the middle of an ongoing chat.
- The visitor no longer sees the internal "82/100, Hot" lead score.
- The automation demo counter no longer stops at 4.
- Chat survives blocked browser storage; Escape closes it and focus returns to the button.
- Audit: "mixed digital and manual" data now scores lower than "mostly digital".

## Backend and project
- `requirements-dev.txt` adds the package the tests need, so `python -m unittest` works on a fresh install. Tests went from 7 to 13.
- `.env` is read for both `python app.py` and `uvicorn app:app`, and relative database paths stay inside the project folder.
- `/api/automation` only accepts a small JSON object. Responses add `X-Frame-Options`, `no-store` for the API and long caching for built assets.
- `manage.py export` guards against spreadsheet formula injection.
- `start.sh` recreates a virtual environment copied from another computer.
- Added `deployment/nginx.conf.example` with rate limits and a request size limit.
- Removed from the package: the two Mac-only virtual environments, the live database, `__pycache__`, Mac metadata files and the stray `.github/modernize` telemetry scripts.
