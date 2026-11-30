from flask import Flask, render_template, request, jsonify
import sqlite3
from pathlib import Path
from datetime import datetime

app = Flask(__name__)
DB_PATH = Path(__file__).with_name("notes.db")

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                content TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        """)

@app.route("/")
def index():
    return render_template("index.html")

@app.get("/api/notes")
def get_notes():
    with get_db() as conn:
        rows = conn.execute(
            "SELECT id, content, created_at, updated_at FROM notes ORDER BY id DESC"
        ).fetchall()
    return jsonify([dict(row) for row in rows])

@app.post("/api/notes")
def create_note():
    data = request.get_json(silent=True) or {}
    content = (data.get("content") or "").strip()
    if not content:
        return jsonify({"error": "Please enter a note."}), 400

    now = datetime.now().isoformat(timespec="seconds")
    with get_db() as conn:
        cur = conn.execute(
            "INSERT INTO notes (content, created_at, updated_at) VALUES (?, ?, ?)",
            (content, now, now)
        )
        note_id = cur.lastrowid
        row = conn.execute(
            "SELECT id, content, created_at, updated_at FROM notes WHERE id = ?",
            (note_id,)
        ).fetchone()
    return jsonify(dict(row)), 201

@app.put("/api/notes/<int:note_id>")
def update_note(note_id):
    data = request.get_json(silent=True) or {}
    content = (data.get("content") or "").strip()
    if not content:
        return jsonify({"error": "Please enter a note."}), 400

    now = datetime.now().isoformat(timespec="seconds")
    with get_db() as conn:
        cur = conn.execute(
            "UPDATE notes SET content = ?, updated_at = ? WHERE id = ?",
            (content, now, note_id)
        )
        if cur.rowcount == 0:
            return jsonify({"error": "Note not found."}), 404
        row = conn.execute(
            "SELECT id, content, created_at, updated_at FROM notes WHERE id = ?",
            (note_id,)
        ).fetchone()
    return jsonify(dict(row))

@app.delete("/api/notes/<int:note_id>")
def delete_note(note_id):
    with get_db() as conn:
        cur = conn.execute("DELETE FROM notes WHERE id = ?", (note_id,))
        if cur.rowcount == 0:
            return jsonify({"error": "Note not found."}), 404
    return jsonify({"success": True})

if __name__ == "__main__":
    init_db()
    app.run(debug=True)
