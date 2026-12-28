"""
store.py — the vault itself: SQLite, one file.

Small and personal, so a file is enough; DB_PATH is read at call time so tests
use their own.
"""
from __future__ import annotations

import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone

SCHEMA = """
CREATE TABLE IF NOT EXISTS answers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    tags TEXT NOT NULL DEFAULT '',
    uses INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
);
"""


def db_path() -> str:
    return os.environ.get("DB_PATH", os.path.join(os.path.dirname(__file__), "..", "vault.db"))


@contextmanager
def connect():
    conn = sqlite3.connect(db_path())
    conn.row_factory = sqlite3.Row
    try:
        conn.execute(SCHEMA)
        yield conn
        conn.commit()
    finally:
        conn.close()


def add(question: str, answer: str, tags: str = "") -> dict:
    created = datetime.now(timezone.utc).isoformat(timespec="seconds")
    with connect() as conn:
        cur = conn.execute(
            "INSERT INTO answers (question, answer, tags, created_at) VALUES (?, ?, ?, ?)",
            (question.strip(), answer.strip(), tags, created),
        )
        row = conn.execute("SELECT * FROM answers WHERE id = ?", (cur.lastrowid,)).fetchone()
        return dict(row)


def all_answers() -> list[dict]:
    with connect() as conn:
        return [dict(r) for r in conn.execute("SELECT * FROM answers ORDER BY id DESC").fetchall()]


def update(answer_id: int, question: str | None = None, answer: str | None = None) -> dict | None:
    with connect() as conn:
        row = conn.execute("SELECT * FROM answers WHERE id = ?", (answer_id,)).fetchone()
        if not row:
            return None
        conn.execute(
            "UPDATE answers SET question = ?, answer = ? WHERE id = ?",
            (question if question is not None else row["question"],
             answer if answer is not None else row["answer"],
             answer_id),
        )
        return dict(conn.execute("SELECT * FROM answers WHERE id = ?", (answer_id,)).fetchone())


def delete(answer_id: int) -> bool:
    with connect() as conn:
        return conn.execute("DELETE FROM answers WHERE id = ?", (answer_id,)).rowcount > 0


def count_use(answer_id: int) -> None:
    with connect() as conn:
        conn.execute("UPDATE answers SET uses = uses + 1 WHERE id = ?", (answer_id,))
