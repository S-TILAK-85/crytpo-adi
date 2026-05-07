"""
Software-only TEE adapter for key isolation simulation.
"""

import hashlib
import hmac
from typing import Dict


class SoftwareTEEAdapter:
    def __init__(self, master_key: str):
        if isinstance(master_key, str):
            master_key = master_key.encode()
        self._master_key = master_key
        self.tee_id = hashlib.sha256(self._master_key).hexdigest()[:16]
        self._attestation = hashlib.sha256(self._master_key + b"tee_attest").hexdigest()

    def derive_key(self, generation: int) -> bytes:
        message = f"gen:{generation}".encode()
        return hmac.new(self._master_key, message, hashlib.sha256).digest()

    def get_status(self) -> Dict[str, str]:
        return {
            "enabled": True,
            "mode": "software",
            "tee_id": self.tee_id,
            "attestation": self._attestation[:16] + "..."
        }
