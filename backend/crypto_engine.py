"""
Cryptographic Engine for Secure Automotive Log System
Implements forward-secure encryption and Merkle-based integrity proofs.
"""

import os
import hashlib
import json
import base64
from datetime import datetime
from typing import Dict, List, Tuple, Optional

from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.backends import default_backend
from cryptography.hazmat.primitives.ciphers.aead import ChaCha20Poly1305

from merkle_tree import build_merkle_tree
from tee_adapter import SoftwareTEEAdapter


class CryptoEngine:
    """Manages encryption, key evolution, and Merkle integrity."""

    def __init__(self, master_key: Optional[str] = None, crypto_suite: str = "CHACHA20-POLY1305"):
        """
        Initialize the cryptographic engine.
        Args:
            master_key: Base master key (defaults to a random one)
            crypto_suite: Encryption suite (AES-256-CBC or CHACHA20-POLY1305)
        """
        if master_key is None:
            master_key = os.urandom(32).hex()

        self.master_key = master_key
        self.crypto_suite = crypto_suite
        self.tee_adapter = SoftwareTEEAdapter(master_key)
        self.current_key = self.tee_adapter.derive_key(0)
        self.key_generation = 0

        self.logs: List[Dict] = []
        self.leaf_hashes: List[str] = []
        self.merkle_levels: List[List[str]] = []
        self.merkle_root: str = ""

        self.ecu_hashes: Dict[str, str] = {}
        self.correlation_snapshots: List[Dict] = []
        self.sync_interval = 5
        
    def evolve_key(self) -> bytes:
        """
        Evolve to the next key (forward security).
        Returns:
            New key for next log entry
        """
        self.key_generation += 1
        self.current_key = self.tee_adapter.derive_key(self.key_generation)
        return self.current_key
    
    def encrypt_log(self, log_data: Dict) -> Tuple[bytes, bytes, Optional[bytes]]:
        """
        Encrypt log data using configured suite.
        Returns:
            Tuple of (ciphertext, nonce_or_iv, tag_optional)
        """
        plaintext = json.dumps(log_data, sort_keys=True).encode("utf-8")

        if self.crypto_suite == "AES-256-CBC":
            iv = os.urandom(16)
            cipher = Cipher(
                algorithms.AES(self.current_key),
                modes.CBC(iv),
                backend=default_backend()
            )
            encryptor = cipher.encryptor()

            padding_length = 16 - (len(plaintext) % 16)
            plaintext += bytes([padding_length] * padding_length)

            encrypted_data = encryptor.update(plaintext) + encryptor.finalize()
            return encrypted_data, iv, None

        if self.crypto_suite == "CHACHA20-POLY1305":
            nonce = os.urandom(12)
            aead = ChaCha20Poly1305(self.current_key)
            encrypted_data = aead.encrypt(nonce, plaintext, None)
            return encrypted_data, nonce, None

        raise ValueError(f"Unsupported crypto suite: {self.crypto_suite}")
    
    def decrypt_log(self, encrypted_data: bytes, nonce_or_iv: bytes, key: bytes) -> Dict:
        """Decrypt log data using configured suite."""
        if self.crypto_suite == "AES-256-CBC":
            cipher = Cipher(
                algorithms.AES(key),
                modes.CBC(nonce_or_iv),
                backend=default_backend()
            )
            decryptor = cipher.decryptor()
            plaintext = decryptor.update(encrypted_data) + decryptor.finalize()
            padding_length = plaintext[-1]
            plaintext = plaintext[:-padding_length]
            return json.loads(plaintext.decode("utf-8"))

        if self.crypto_suite == "CHACHA20-POLY1305":
            aead = ChaCha20Poly1305(key)
            plaintext = aead.decrypt(nonce_or_iv, encrypted_data, None)
            return json.loads(plaintext.decode("utf-8"))

        raise ValueError(f"Unsupported crypto suite: {self.crypto_suite}")
    
    def compute_leaf_hash(self, encrypted_data: bytes, nonce_or_iv: bytes, metadata: Dict) -> str:
        """Compute SHA-256 hash for Merkle leaf integrity."""
        metadata_bytes = json.dumps(metadata, sort_keys=True).encode("utf-8")
        data_to_hash = encrypted_data + nonce_or_iv + metadata_bytes
        return hashlib.sha256(data_to_hash).hexdigest()

    def _update_merkle(self) -> None:
        self.merkle_levels, self.merkle_root = build_merkle_tree(self.leaf_hashes)

    def _update_cross_ecu(self, ecu_id: str, leaf_hash: str, timestamp: str, entry_number: int) -> str:
        previous = self.ecu_hashes.get(ecu_id, "INITIAL")
        data = f"{previous}|{leaf_hash}|{timestamp}".encode("utf-8")
        ecu_hash = hashlib.sha256(data).hexdigest()
        self.ecu_hashes[ecu_id] = ecu_hash

        if entry_number % self.sync_interval == 0:
            sorted_items = sorted(self.ecu_hashes.items())
            leafs = [hashlib.sha256(f"{ecu}:{h}".encode("utf-8")).hexdigest() for ecu, h in sorted_items]
            levels, root = build_merkle_tree(leafs)
            snapshot = {
                "snapshot_index": len(self.correlation_snapshots) + 1,
                "entry_number": entry_number,
                "timestamp": timestamp,
                "ecu_hashes": dict(self.ecu_hashes),
                "correlation_root": root,
            }
            self.correlation_snapshots.append(snapshot)

        return ecu_hash
    
    def add_log_entry(self, ecu_id: str, event_type: str, message: str) -> Dict:
        """
        Add a new log entry to the system
        Args:
            ecu_id: Electronic Control Unit ID
            event_type: Type of event (FAULT, DEPLOY, ERROR, DTC, CRASH)
            message: Event message
        Returns:
            Complete log entry with encryption and hashing
        """
        # Create log entry
        entry_number = len(self.logs) + 1
        timestamp = datetime.now().isoformat()
        
        severity_map = {
            "FAULT": 3,
            "ERROR": 4,
            "DEPLOY": 5,
            "DTC": 2,
            "CRASH": 5
        }
        message_length = len(message or "")
        event_severity = severity_map.get(event_type, 1)

        log_data = {
            "timestamp": timestamp,
            "ecu_id": ecu_id,
            "event_type": event_type,
            "message": message,
            "message_length": message_length,
            "event_severity": event_severity
        }
        
        encrypted_data, nonce_or_iv, _ = self.encrypt_log(log_data)

        metadata = {
            "entry_number": entry_number,
            "timestamp": timestamp,
            "ecu_id": ecu_id,
            "event_type": event_type,
            "message_length": message_length,
            "event_severity": event_severity
        }
        leaf_hash = self.compute_leaf_hash(encrypted_data, nonce_or_iv, metadata)
        self.leaf_hashes.append(leaf_hash)
        self._update_merkle()
        ecu_chain_hash = self._update_cross_ecu(ecu_id, leaf_hash, timestamp, entry_number)

        entry = {
            "entry_number": entry_number,
            "timestamp": timestamp,
            "ecu_id": ecu_id,
            "event_type": event_type,
            "message_length": message_length,
            "event_severity": event_severity,
            "encrypted_data": base64.b64encode(encrypted_data).decode(),
            "nonce_or_iv": base64.b64encode(nonce_or_iv).decode(),
            "crypto_suite": self.crypto_suite,
            "merkle_leaf": leaf_hash,
            "merkle_root": self.merkle_root,
            "ecu_chain_hash": ecu_chain_hash,
            "key_generation": self.key_generation
        }
        
        self.logs.append(entry)
        
        # Evolve key for next entry
        self.evolve_key()
        
        return entry
    
    def get_all_logs(self) -> List[Dict]:
        """Get all log entries (encrypted form)"""
        return self.logs.copy()
    
    def export_logs(self) -> Dict:
        """Export all logs with metadata."""
        return {
            "total_entries": len(self.logs),
            "merkle_root": self.merkle_root,
            "key_generation": self.key_generation,
            "crypto_suite": self.crypto_suite,
            "correlation_snapshots": self.correlation_snapshots,
            "logs": self.logs
        }
