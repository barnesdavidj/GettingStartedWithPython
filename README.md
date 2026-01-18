# Kanban & List ToDo App

Simple single-page ToDo application with two views: Kanban and List. Data is stored in the browser's `localStorage`. A minimal Flask server is provided to serve the static files.

Quick start

1. (Optional) Create a virtual environment and activate it.

```bash
python3 -m venv .venv
source .venv/bin/activate
```


2. Install dependencies via `pyproject.toml` and install the package (editable install recommended):

```bash
python -m pip install -e .
```

3. Run the app:

```bash
# After install you can run the console script:
kanban-todo

# Or run directly with Python:
python app.py
```

4. Open http://127.0.0.1:5000 in your browser.

Notes
- Tasks and columns persist in browser localStorage under key `kanbanData_v1`.
- This is a minimal starter; feel free to add export/import, server persistence, or authentication.
- You mentioned having `uv` installed; this project is a Flask WSGI app. Running under `uvicorn` requires an ASGI adapter and is not configured by default.
