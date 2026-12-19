import sqlite3
from pathlib import Path
from typing import Any


DB_PATH = Path(__file__).with_name("bhonduai.db")


def _connect() -> sqlite3.Connection:
    connection = sqlite3.connect(DB_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database() -> None:
    with _connect() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                gender TEXT NOT NULL DEFAULT 'prefer_not_to_say'
                    CHECK (gender IN ('male', 'female', 'non_binary', 'prefer_not_to_say')),
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
            """
        )


def create_user(
    name: str,
    email: str,
    password_hash: str,
    gender: str,
) -> dict[str, Any]:
    with _connect() as connection:
        cursor = connection.execute(
            """
            INSERT INTO users (name, email, password_hash, gender)
            VALUES (?, ?, ?, ?)
            """,
            (name, email.strip().lower(), password_hash, gender),
        )
        user = connection.execute(
            "SELECT * FROM users WHERE id = ?",
            (cursor.lastrowid,),
        ).fetchone()
    if user is None:
        raise RuntimeError("The newly created user could not be loaded.")
    return dict(user)


def get_user_by_email(email: str) -> dict[str, Any] | None:
    with _connect() as connection:
        user = connection.execute(
            "SELECT * FROM users WHERE email = ?",
            (email.strip().lower(),),
        ).fetchone()
    return dict(user) if user is not None else None


def get_user_by_id(user_id: int) -> dict[str, Any] | None:
    with _connect() as connection:
        user = connection.execute(
            "SELECT * FROM users WHERE id = ?",
            (user_id,),
        ).fetchone()
    return dict(user) if user is not None else None
