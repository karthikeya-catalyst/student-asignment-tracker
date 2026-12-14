# 📚 Assignment Tracker

![Python](https://img.shields.io/badge/Python-3.8%2B-blue) ![Flask](https://img.shields.io/badge/Flask-3.x-lightgrey)

A lightweight, self-contained web app that helps students keep track of assignments and deadlines. Built with Python Flask on the backend, SQLite for storage, and plain HTML/CSS/JavaScript on the frontend — no login, no external APIs, no database server required.

---

## Features

- Add, edit, and delete assignments
- Subject categories and **High / Medium / Low** priority levels
- Due date tracking with automatic **Overdue / Due Today / Pending** row highlighting
- Mark assignments as complete (with **Undo**)
- Live filtering by subject, priority, status, and keyword search
- Summary dashboard: **Total**, **Pending**, **Completed**, **Overdue** counts
- Responsive design — works on mobile and desktop
- No login, no external APIs, no database server required

---

## Prerequisites

- **Python 3.8 or newer** — [python.org/downloads](https://www.python.org/downloads/)
- **pip** — comes bundled with Python

---

## Setup & Run

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   ```

2. **Navigate to the project folder**
   ```bash
   cd assignment-tracker
   ```

3. **Install Flask** (the only dependency)
   ```bash
   pip install flask
   ```

4. **Run the app**
   ```bash
   python app.py
   ```

5. **Open your browser at**
   ```
   http://127.0.0.1:5000
   ```

That's it — `tracker.db` is created automatically on the first run.

---

## Folder Structure

```
assignment-tracker/
├── app.py
├── database.py
├── tracker.db          ← auto-created on first run
├── static/
│   ├── style.css
│   └── app.js
├── templates/
│   └── index.html
└── README.md
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Serves the web app |
| GET | `/api/assignments` | Get all assignments |
| POST | `/api/assignments` | Create a new assignment |
| PUT | `/api/assignments/<id>` | Update an assignment |
| PATCH | `/api/assignments/<id>/done` | Toggle done status |
| DELETE | `/api/assignments/<id>` | Delete an assignment |

---

## How It Works

The Flask server exposes a small REST JSON API and serves a single HTML page (`index.html`). When you open the app in your browser, JavaScript fetches all assignments from `/api/assignments` and renders them into the page without any full-page reloads. All create, update, and delete actions are sent as JSON requests to the API, which reads and writes to a local SQLite database file (`tracker.db`) using Python's built-in `sqlite3` module. The result is a fast, self-contained app that runs entirely on your own machine with no external services.

---

## Tech Stack

- **Python 3** — runtime
- **Flask** — web framework and JSON API
- **SQLite3** — embedded database (Python standard library)
- **HTML5** — page structure
- **CSS3** (custom) — responsive styling
- **Vanilla JavaScript (ES6+)** — fetch, DOM rendering, live filtering, modal

---

## Licence

MIT
