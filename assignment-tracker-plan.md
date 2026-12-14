# Assignment Tracker — Development Plan

## Top-Level Overview

Build a lightweight, self-contained **Student Assignment & Deadline Tracker** web application using:

- **Backend:** Python Flask (REST-style JSON API)
- **Database:** SQLite (single-file, no server required)
- **Frontend:** HTML, CSS (custom responsive stylesheet), Vanilla JavaScript (fetch API)

Students can add, edit, complete, delete, and filter assignments. Each assignment has a subject, title, priority level (High / Medium / Low), and due date. The UI automatically highlights overdue and due-soon items. A summary dashboard shows live counts for Total, Pending, Completed, and Overdue tasks.

**No login system. No external APIs. No third-party JS frameworks.**

---

## Confirmed Design Decisions

| Decision | Choice |
|---|---|
| Filtering | Live client-side JS filtering (no page reload) |
| Edit UX | Modal dialog (vanilla JS) |
| CRUD communication | REST JSON API (fetch/AJAX — no full-page reloads) |

---

## Folder Structure

```
assignment-tracker/
│
├── app.py                  ← Flask app + all JSON API routes
├── database.py             ← SQLite connection helper and schema init
├── tracker.db              ← SQLite file (auto-created at startup)
│
├── static/
│   ├── style.css           ← All CSS (responsive, modern)
│   └── app.js              ← All vanilla JS (fetch, filter, modal, DOM)
│
├── templates/
│   └── index.html          ← Single-page shell (no Jinja loops — JS renders rows)
│
└── README.md               ← Setup and usage instructions
```

---

## Sub-Tasks

---

### Sub-Task 1 — Project Scaffold & Database Layer

**Status:** `[x] done`

**Intent:**
Set up the project folder structure, the SQLite schema, and the `database.py` helper module. This is the foundation everything else depends on.

**Expected Outcomes:**
- Running `python app.py` creates `tracker.db` automatically with the correct schema.
- `database.py` exports reusable `get_db()` and `close_db()` helpers.
- The assignments table has all required columns.

**Todo List:**
1. Create the folder structure: `static/`, `templates/`, root files.
2. Write `database.py`:
   - `get_db()` — opens a SQLite connection with `row_factory = sqlite3.Row` so columns are accessible by name.
   - `init_db()` — creates the `assignments` table if it does not exist.
   - Table columns: `id` (PK autoincrement), `subject` (TEXT), `title` (TEXT), `priority` (TEXT — "High"/"Medium"/"Low"), `due_date` (TEXT ISO-8601), `done` (INTEGER default 0), `created_at` (TEXT default current timestamp).
3. Write the minimal `app.py` skeleton: import Flask, call `init_db()` on startup, `app.run(debug=True)`.
4. Verify `tracker.db` and the table are created on first run.

**Relevant Context:**
- `database.py` is imported by `app.py` only — no other module touches the DB directly.
- Use `sqlite3.Row` row factory so route handlers can reference `row["column_name"]` instead of positional indices.

---

### Sub-Task 2 — Flask JSON API Routes

**Status:** `[x] done`

**Intent:**
Implement all five REST-style JSON endpoints that the frontend JavaScript will call. No HTML rendering happens here — every route returns JSON.

**Expected Outcomes:**
- `GET  /api/assignments` — returns all assignments as a JSON array, ordered by `due_date ASC`.
- `POST /api/assignments` — accepts JSON body, inserts a new assignment, returns the created row.
- `PUT  /api/assignments/<id>` — accepts JSON body, updates any fields, returns the updated row.
- `PATCH /api/assignments/<id>/done` — toggles the `done` field, returns the updated row.
- `DELETE /api/assignments/<id>` — deletes the row, returns `{"success": true}`.
- `GET /` — serves `index.html` (the single-page shell).

**Todo List:**
1. Add a `/` route in `app.py` that returns `render_template("index.html")`.
2. Implement `GET /api/assignments` — query all rows, convert to list of dicts using `dict(row)`, return `jsonify(list)`.
3. Implement `POST /api/assignments` — read JSON from `request.get_json()`, validate required fields (`subject`, `title`, `due_date`, `priority`), insert, return new row with 201 status.
4. Implement `PUT /api/assignments/<int:id>` — read JSON, UPDATE the row, return updated row.
5. Implement `PATCH /api/assignments/<int:id>/done` — flip `done` (0→1 or 1→0), return updated row.
6. Implement `DELETE /api/assignments/<int:id>` — DELETE the row, return `{"success": true}` with 200.
7. Add a simple 404 JSON handler for unknown routes.

**Relevant Context:**
- All routes live in `app.py`.
- Use `flask.jsonify` for all responses.
- Dates are stored and returned as ISO-8601 strings (`YYYY-MM-DD`). No timezone conversion needed.
- Input validation is minimal — only check that required fields are present (this is an internal single-user app).

---

### Sub-Task 3 — HTML Shell & CSS Styling

**Status:** `[x] done`

**Intent:**
Build the single `index.html` page and the complete `style.css`. The HTML is a static shell — JavaScript will inject all dynamic content. CSS must be responsive and visually clean with status-based row highlighting.

**Expected Outcomes:**
- `index.html` loads with a visible dashboard, filter bar, Add button, and an empty assignment table — all styled.
- Dashboard shows four cards: Total, Pending, Completed, Overdue (populated by JS later).
- Filter bar has three dropdowns: Subject (dynamic), Priority (High/Medium/Low/All), Status (All/Pending/Completed/Overdue).
- A modal dialog markup is present (hidden by default) for the Add/Edit form.
- CSS highlights overdue rows (red tint), due-today rows (amber tint), and completed rows (grey strike-through).
- Layout is responsive down to mobile widths.

**Todo List:**
1. Write `templates/index.html`:
   - `<head>` with meta viewport, title, link to `static/style.css`, defer link to `static/app.js`.
   - Dashboard section: four `<div class="stat-card">` elements with `id` attributes for JS to update.
   - Filter bar: three `<select>` elements (`#filter-subject`, `#filter-priority`, `#filter-status`) plus a text search `<input id="filter-search">`.
   - "Add Assignment" `<button id="btn-add">` above the table.
   - `<table id="assignments-table">` with `<thead>` (Subject, Title, Priority, Due Date, Status, Actions) and an empty `<tbody id="assignments-body">`.
   - Modal `<div id="modal">` containing a form with fields: subject (text), title (text), priority (select), due_date (date). Hidden submit button for JS control. Close button.
2. Write `static/style.css`:
   - CSS custom properties (variables) for the colour palette (primary blue, success green, warning amber, danger red, neutral grey).
   - Base reset + body font (system-ui stack).
   - `.stat-card` grid layout for the dashboard row.
   - Table styles: alternating row colours, sticky header.
   - Row state classes: `.row-overdue`, `.row-due-today`, `.row-done`.
   - Modal overlay styles (fixed, centred, backdrop blur).
   - Filter bar flex layout.
   - Responsive breakpoints: stack dashboard cards and hide non-essential table columns below 600px.
   - Priority badge pill styles: `.badge-high` (red), `.badge-medium` (amber), `.badge-low` (green).

**Relevant Context:**
- No CSS framework — pure custom CSS only.
- JS will add/remove `.row-overdue`, `.row-due-today`, `.row-done` classes when rendering rows.
- The modal is reused for both Add and Edit — JS pre-fills the form fields for Edit.

---

### Sub-Task 4 — Vanilla JavaScript (Fetch, Render, Filter, Modal)

**Status:** `[x] done`

**Intent:**
Write all client-side logic in `static/app.js`. This single file is responsible for fetching data from the JSON API, rendering the table, updating the dashboard counters, handling live filtering, and managing the Add/Edit modal.

**Expected Outcomes:**
- On page load, all assignments are fetched and rendered in the table.
- Dashboard counters update automatically after every fetch.
- Typing in the search box or changing a dropdown filter instantly hides/shows rows — no network call.
- Clicking "Add Assignment" opens the modal with an empty form; submitting POSTs to the API and re-renders.
- Clicking "Edit" on a row opens the modal pre-filled with that row's data; submitting PUTs to the API and re-renders.
- Clicking "Done" on a row PATCHes the done state and re-renders.
- Clicking "Delete" shows a `confirm()` dialog, then DELETEs and re-renders.
- Rows are automatically tagged with the correct CSS class based on `due_date` vs today and `done` state.

**Todo List:**
1. Define module-level state: `let assignments = []` (local cache of all rows from the API).
2. Write `fetchAssignments()` — calls `GET /api/assignments`, stores result in `assignments`, calls `render()` and `updateDashboard()`.
3. Write `render()` — iterates over `assignments`, applies active filter values, builds `<tr>` HTML strings, injects into `#assignments-body`.
   - Row class logic: if `done == 1` → `.row-done`; else if `due_date < today` → `.row-overdue`; else if `due_date == today` → `.row-due-today`.
   - Priority badge: wrap priority text in `<span class="badge badge-{priority.toLowerCase()}">`.
   - Action buttons per row: "Done" (or "Undo"), "Edit", "Delete".
4. Write `updateDashboard()` — compute counts from `assignments` array, update the four stat card DOM elements.
5. Write live filter logic — attach `input`/`change` event listeners to `#filter-search`, `#filter-subject`, `#filter-priority`, `#filter-status`; each calls `render()` (no fetch).
6. Populate `#filter-subject` dropdown dynamically from unique subject values in `assignments`.
7. Write modal helpers: `openModal(assignment = null)` — if `assignment` is provided, pre-fill form fields and set a `data-edit-id` attribute on the form. `closeModal()` — clears the form and hides the modal.
8. Write form submit handler — reads `data-edit-id` to decide POST vs PUT, sends JSON body, calls `fetchAssignments()` on success, closes modal.
9. Wire "Add Assignment" button to `openModal()`.
10. Use event delegation on `#assignments-body` to handle "Done", "Edit", "Delete" button clicks by reading `data-id` attributes from the clicked button.
11. Call `fetchAssignments()` on `DOMContentLoaded`.

**Relevant Context:**
- All date comparisons use `new Date().toISOString().split("T")[0]` for today's date string.
- Use `fetch` with `method`, `headers: {"Content-Type": "application/json"}`, and `body: JSON.stringify(data)` for POST/PUT/PATCH/DELETE.
- Event delegation (single listener on `#assignments-body`) is preferred over attaching listeners to every row button.

---

### Sub-Task 5 — README.md

**Status:** `[x] done`

**Intent:**
Write a clear, beginner-friendly `README.md` suitable for GitHub. It should let any student clone the repo and run the app in under two minutes.

**Expected Outcomes:**
- README covers: project description, feature list, folder structure, setup steps, how to run, and a brief API reference table.
- No external tools or accounts required — just Python and pip.

**Todo List:**
1. Write project title, one-paragraph description, and feature bullet list.
2. Add prerequisites section: Python 3.8+, pip.
3. Add setup steps: clone repo → `pip install flask` → `python app.py` → open browser.
4. Add folder structure diagram (ASCII tree).
5. Add API reference table: Method, Endpoint, Description.
6. Add a "How it works" section summarising the Flask + SQLite + JS architecture in plain language.
7. Add licence note (MIT).

**Relevant Context:**
- Flask is the only pip dependency — `sqlite3` is part of the Python standard library.
- Optionally suggest `pip install flask` or a one-line `requirements.txt` with just `flask`.

---

## Implementation Order

```
Sub-Task 1 (DB layer)
    → Sub-Task 2 (API routes)
        → Sub-Task 3 (HTML + CSS)
            → Sub-Task 4 (JavaScript)
                → Sub-Task 5 (README)
```

Each sub-task can be reviewed and approved before the next begins.
