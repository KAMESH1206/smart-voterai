import hashlib
import time
from typing import Dict, Any

class Blockchain:
    @staticmethod
    def get_voter_hash(aadhaar: str) -> str:
        """Generate a hash for the voter using their Aadhaar number"""
        return hashlib.sha256(aadhaar.encode()).hexdigest()
    
    @staticmethod
    def create_block(voter_hash: str, candidate_id: int, previous_hash: str) -> Dict[str, Any]:
        """Create a new blockchain block for a vote"""
        timestamp = time.time()
        
        # Create block data
        block_data = f"{voter_hash}{candidate_id}{timestamp}{previous_hash}"
        block_hash = hashlib.sha256(block_data.encode()).hexdigest()
        
        return {
            "hash": block_hash,
            "voter_hash": voter_hash,
            "candidate_id": candidate_id,
            "timestamp": timestamp,
            "previous_hash": previous_hash
        }

    @staticmethod
    def compute_hash(data: Dict[str, Any]) -> str:
        """Compute the hash for a block data dictionary"""
        block_string = f"{data['voter_hash']}{data['candidate_id']}{data['timestamp']}{data['previous_hash']}"
        return hashlib.sha256(block_string.encode()).hexdigest()
