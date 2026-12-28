#!/usr/bin/env bash
# One-command start for macOS and Linux: sets up Python, prepares the database and runs the site.
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -f .env ]; then
  cp .env.example .env
  echo "A new .env file was created in this folder."
  echo "Open it and fill in ADMIN_PASSWORD, plus either DB_ENGINE=sqlite (local use, nothing to install)"
  echo "or your PostgreSQL details in the DB_ lines. Then run this again."
  exit 1
fi

if [ ! -f frontend/dist/index.html ]; then
  echo "Building the React frontend (first run needs internet for npm packages)..."
  (cd frontend && npm install && npm run build)
fi

# Recreate the virtual environment if it is missing or was copied from another computer.
if [ ! -x .venv/bin/python ] || ! .venv/bin/python -c "import sys" >/dev/null 2>&1; then
  echo "Creating Python virtual environment..."
  rm -rf .venv
  python3 -m venv .venv
fi

# shellcheck disable=SC1091
source .venv/bin/activate
python -m pip install --quiet --disable-pip-version-check -r requirements.txt

# Create the database on the first run. If this fails, the message says what to fix in .env.
python manage.py init >/dev/null 2>&1 || python manage.py create-db

exec python app.py
