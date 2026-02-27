from fastapi import APIRouter
from services.blockchain_service import Blockchain
import sqlite3

router = APIRouter()

@router.post("/cast")
def cast_vote(aadhaar: str, candidate_id: int):
    voter_hash = Blockchain.get_voter_hash(aadhaar)
    
    conn = sqlite3.connect("database.db")
    cur = conn.cursor()

    # 1. Check double voting
    cur.execute("SELECT * FROM votes WHERE voter_hash=?", (voter_hash,))
    if cur.fetchone():
        conn.close()
        return {"error": "Already voted"}

    # 2. Get chain link
    cur.execute("SELECT block_hash FROM votes ORDER BY id DESC LIMIT 1")
    last_block = cur.fetchone()
    previous_hash = last_block[0] if last_block else "0"

    # 3. Create block
    block = Blockchain.create_block(voter_hash, candidate_id, previous_hash)

    # 4. Save
    cur.execute(
        """INSERT INTO votes 
           (voter_hash, candidate_id, timestamp, previous_hash, block_hash) 
           VALUES (?, ?, ?, ?, ?)""",
        (voter_hash, candidate_id, block["timestamp"], block["previous_hash"], block["hash"])
    )
    
    conn.commit()
    conn.close()

    return {"success": True}

@router.get("/results")
def get_results():
    conn = sqlite3.connect("database.db")
    cur = conn.cursor()
    
    # Vote counts
    cur.execute("SELECT candidate_id, COUNT(*) FROM votes GROUP BY candidate_id")
    rows = cur.fetchall()

    # Integrity check and collect blocks
    cur.execute("SELECT id, voter_hash, candidate_id, timestamp, previous_hash, block_hash FROM votes ORDER BY id DESC")
    all_blocks_raw = cur.fetchall()
    
    blocks = []
    is_valid = True
    for i in range(len(all_blocks_raw)):
        # Calculate for integrity check (ascending check usually better but we'll do quick check here)
        block_data = {
            "timestamp": all_blocks_raw[i][3],
            "voter_hash": all_blocks_raw[i][1],
            "candidate_id": all_blocks_raw[i][2],
            "previous_hash": all_blocks_raw[i][4]
        }
        computed = Blockchain.compute_hash(block_data)
        if computed != all_blocks_raw[i][5]:
            is_valid = False
            
        blocks.append({
            "id": all_blocks_raw[i][0],
            "voter_hash": all_blocks_raw[i][1][:12] + "...", # Shortened for display
            "candidate_id": all_blocks_raw[i][2],
            "timestamp": all_blocks_raw[i][3],
            "block_hash": all_blocks_raw[i][5]
        })
            
    conn.close()
    
    results = {str(row[0]): row[1] for row in rows}
    return {
        "results": results, 
        "integrity": is_valid,
        "transactions": blocks # <--- Return the full list of votes
    }
