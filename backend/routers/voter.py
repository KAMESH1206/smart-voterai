from fastapi import APIRouter
import sqlite3

router = APIRouter()

@router.get("/fetch")
def fetch_voter(voter_id: str, constituency: str):
    conn = sqlite3.connect("database.db")
    cursor = conn.cursor()

    cursor.execute(
        "SELECT name, dob, address FROM voters WHERE TRIM(voter_id)=? AND UPPER(TRIM(constituency))=UPPER(?)",
        (voter_id.strip(), constituency.strip())
    )
    row = cursor.fetchone()
    conn.close()

    if row:
        return {
            "found": True,
            "name": row[0],
            "dob": row[1],
            "address": row[2],
            "constituency": constituency
        }
    else:
        return {
            "found": False,
            "message": "Voter ID not found in selected constituency"
        }
