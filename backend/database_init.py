import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "database.db")

conn = sqlite3.connect(DB_PATH)
cur = conn.cursor()

cur.execute("""
CREATE TABLE IF NOT EXISTS users (
    aadhaar TEXT PRIMARY KEY,
    name TEXT,
    email TEXT,
    verified INTEGER DEFAULT 0
)
""")

cur.execute("""
CREATE TABLE IF NOT EXISTS votes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    voter_hash TEXT UNIQUE,
    candidate_id INTEGER,
    timestamp REAL,
    previous_hash TEXT,
    block_hash TEXT
)
""")

cur.execute("""
CREATE TABLE IF NOT EXISTS voters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    voter_id TEXT UNIQUE,
    name TEXT,
    dob TEXT,
    constituency TEXT,
    address TEXT
)
""")

cur.executemany("""
INSERT OR IGNORE INTO voters (voter_id, name, dob, constituency, address)
VALUES (?, ?, ?, ?, ?)
""", [
    ("YSS2417103", "Kamesh MR", "1999-01-01", "Minjur", "Minjur Main Road"),
    ("YSS2417104", "Ravi Kumar", "1995-05-10", "Ponneri", "Ponneri East"),
    ("YSS2417105", "Suresh", "1992-08-15", "Redhills", "Redhills North"),
    ("YSS2417106", "Vijay", "1974-06-22", "Chennai", "Chennai South"),
    ("YSS2417107", "Stalin", "1953-03-01", "Chennai", "Chennai Central"),
    ("YSS2417108", "Edappadi", "1954-05-12", "Salem", "Salem West"),
])

conn.commit()
conn.close()

print("✅ DATABASE CREATED SUCCESSFULLY AT:", DB_PATH)
