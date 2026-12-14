from flask import Flask, jsonify, render_template, request
from database import get_db, close_db, init_db

app = Flask(__name__)


# ---------------------------------------------------------------------------
# GET / — serve the single-page shell
# ---------------------------------------------------------------------------
@app.route("/")
def index():
    return render_template("index.html")


# ---------------------------------------------------------------------------
# GET /api/assignments — return all assignments ordered by due_date ASC
# ---------------------------------------------------------------------------
@app.route("/api/assignments", methods=["GET"])
def get_assignments():
    conn = get_db()
    try:
        rows = conn.execute(
            "SELECT * FROM assignments ORDER BY due_date ASC"
        ).fetchall()
        return jsonify([dict(row) for row in rows])
    finally:
        close_db(conn)


# ---------------------------------------------------------------------------
# POST /api/assignments — insert a new assignment, return 201 + created row
# ---------------------------------------------------------------------------
@app.route("/api/assignments", methods=["POST"])
def create_assignment():
    data = request.get_json()
    required = ("subject", "title", "due_date", "priority")
    if not data or any(data.get(f) is None for f in required):
        return jsonify({"error": "subject, title, due_date, and priority are required"}), 400

    conn = get_db()
    try:
        cursor = conn.execute(
            "INSERT INTO assignments (subject, title, priority, due_date) VALUES (?, ?, ?, ?)",
            (data["subject"], data["title"], data["priority"], data["due_date"]),
        )
        conn.commit()
        row = conn.execute(
            "SELECT * FROM assignments WHERE id = ?", (cursor.lastrowid,)
        ).fetchone()
        return jsonify(dict(row)), 201
    finally:
        close_db(conn)


# ---------------------------------------------------------------------------
# PUT /api/assignments/<id> — update provided fields, return updated row
# ---------------------------------------------------------------------------
@app.route("/api/assignments/<int:id>", methods=["PUT"])
def update_assignment(id):
    data = request.get_json() or {}
    allowed = ("subject", "title", "priority", "due_date")
    fields = {k: data[k] for k in allowed if k in data}
    if not fields:
        return jsonify({"error": "No updatable fields provided"}), 400

    set_clause = ", ".join(f"{k} = ?" for k in fields)
    values = list(fields.values()) + [id]

    conn = get_db()
    try:
        conn.execute(f"UPDATE assignments SET {set_clause} WHERE id = ?", values)
        conn.commit()
        row = conn.execute(
            "SELECT * FROM assignments WHERE id = ?", (id,)
        ).fetchone()
        if row is None:
            return jsonify({"error": "Not found"}), 404
        return jsonify(dict(row))
    finally:
        close_db(conn)


# ---------------------------------------------------------------------------
# PATCH /api/assignments/<id>/done — toggle done (0→1 / 1→0)
# ---------------------------------------------------------------------------
@app.route("/api/assignments/<int:id>/done", methods=["PATCH"])
def toggle_done(id):
    conn = get_db()
    try:
        row = conn.execute(
            "SELECT * FROM assignments WHERE id = ?", (id,)
        ).fetchone()
        if row is None:
            return jsonify({"error": "Not found"}), 404
        new_done = 0 if row["done"] else 1
        conn.execute("UPDATE assignments SET done = ? WHERE id = ?", (new_done, id))
        conn.commit()
        updated = conn.execute(
            "SELECT * FROM assignments WHERE id = ?", (id,)
        ).fetchone()
        return jsonify(dict(updated))
    finally:
        close_db(conn)


# ---------------------------------------------------------------------------
# DELETE /api/assignments/<id> — delete the row, return {"success": true}
# ---------------------------------------------------------------------------
@app.route("/api/assignments/<int:id>", methods=["DELETE"])
def delete_assignment(id):
    conn = get_db()
    try:
        conn.execute("DELETE FROM assignments WHERE id = ?", (id,))
        conn.commit()
        return jsonify({"success": True})
    finally:
        close_db(conn)


# ---------------------------------------------------------------------------
# 404 handler — JSON response for unknown routes
# ---------------------------------------------------------------------------
@app.errorhandler(404)
def not_found(e):
    return jsonify({"error": "Not found"}), 404


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    init_db()
    app.run(debug=True)
