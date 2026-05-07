"""
Tamper Detection and Classification System
Identifies and classifies tampering attacks on log chains
"""

import hashlib
import json
import base64
import binascii
from typing import Dict, List, Tuple, Optional
from enum import Enum

from merkle_tree import build_merkle_tree, verify_merkle_proof


class TamperType(Enum):
    """Classification of tampering types"""
    NO_TAMPERING = "NO_TAMPERING"
    ENTRY_MODIFIED = "ENTRY_MODIFIED"
    ENTRY_DELETED = "ENTRY_DELETED"
    ENTRY_REORDERED = "ENTRY_REORDERED"
    FILE_REPLACED = "FILE_REPLACED"
    PARTIAL_TRUNCATION = "PARTIAL_TRUNCATION"
    MULTIPLE_TAMPERING = "MULTIPLE_TAMPERING"


class TamperDetector:
    """Detects and classifies tampering in log chains"""
    
    def __init__(self, crypto_engine):
        """
        Initialize tamper detector
        Args:
            crypto_engine: Reference to CryptoEngine instance
        """
        self.crypto_engine = crypto_engine
    
    def _recompute_leaf_hash(self, entry: Dict) -> Optional[str]:
        """Recompute Merkle leaf hash for an entry."""
        diagnostics = self._compute_leaf_diagnostics(entry)
        if not diagnostics:
            return None
        return diagnostics.get("computed_leaf")

    def _compute_leaf_diagnostics(self, entry: Dict) -> Optional[Dict]:
        encrypted_b64 = entry.get("encrypted_data", "")
        nonce_or_iv_b64 = entry.get("nonce_or_iv") or entry.get("iv")
        if not encrypted_b64 or not nonce_or_iv_b64:
            return None

        try:
            encrypted_data = base64.b64decode(encrypted_b64)
            nonce_or_iv = base64.b64decode(nonce_or_iv_b64)
        except (binascii.Error, ValueError):
            return None

        metadata = {
            "entry_number": entry.get("entry_number"),
            "timestamp": entry.get("timestamp"),
            "ecu_id": entry.get("ecu_id"),
            "event_type": entry.get("event_type"),
            "message_length": entry.get("message_length"),
            "event_severity": entry.get("event_severity")
        }
        metadata_json = json.dumps(metadata, sort_keys=True)
        metadata_bytes = metadata_json.encode("utf-8")
        data_to_hash = encrypted_data + nonce_or_iv + metadata_bytes
        computed = hashlib.sha256(data_to_hash).hexdigest()

        steps = [
            {
                "step": 1,
                "action": "Decode base64 ciphertext",
                "detail": f"{len(encrypted_data)} bytes"
            },
            {
                "step": 2,
                "action": "Decode base64 nonce/iv",
                "detail": f"{len(nonce_or_iv)} bytes"
            },
            {
                "step": 3,
                "action": "Canonical metadata JSON",
                "detail": metadata_json
            },
            {
                "step": 4,
                "action": "Concatenate ciphertext || nonce || metadata",
                "detail": f"{len(data_to_hash)} bytes"
            },
            {
                "step": 5,
                "action": "SHA-256 hash",
                "detail": computed
            }
        ]

        return {
            "computed_leaf": computed,
            "metadata_json": metadata_json,
            "steps": steps
        }

    def _build_merkle_steps(self, leaf_hashes: List[str], max_levels: int = 3, max_pairs: int = 3) -> Dict:
        if not leaf_hashes:
            return {"levels": [], "truncated": False}

        levels = []
        current = leaf_hashes[:]
        truncated = False
        level_index = 0

        while len(current) > 1 and level_index < max_levels:
            pairs = []
            pair_limit = min(len(current), max_pairs * 2)
            for i in range(0, pair_limit, 2):
                left = current[i]
                right = current[i + 1] if i + 1 < len(current) else current[i]
                parent = hashlib.sha256(bytes.fromhex(left) + bytes.fromhex(right)).hexdigest()
                pairs.append({
                    "left": left,
                    "right": right,
                    "parent": parent,
                    "equation": "parent = SHA256(left || right)"
                })

            levels.append({
                "level": level_index,
                "pairs": pairs
            })

            next_level = []
            for i in range(0, len(current), 2):
                left = current[i]
                right = current[i + 1] if i + 1 < len(current) else current[i]
                next_level.append(hashlib.sha256(bytes.fromhex(left) + bytes.fromhex(right)).hexdigest())
            current = next_level
            level_index += 1

        if len(leaf_hashes) > max_pairs * 2:
            truncated = True

        return {"levels": levels, "truncated": truncated}
    
    def verify_logs(self, logs: List[Dict]) -> Dict:
        """
        Verify entire log chain for tampering
        Args:
            logs: List of log entries to verify
        Returns:
            Verification report with tampering classification
        """
        if not logs:
            return {
                "status": "VERIFIED",
                "tamper_detected": False,
                "tamper_type": TamperType.NO_TAMPERING.value,
                "message": "No logs to verify",
                "details": []
            }
        
        tampering_report = []
        tamper_detected = False
        tamper_type = TamperType.NO_TAMPERING

        expected_total = len(self.crypto_engine.logs)
        if expected_total and len(logs) != expected_total:
            tamper_detected = True
            tamper_type = TamperType.PARTIAL_TRUNCATION
            tampering_report.append({
                "entry": "ALL",
                "issue": "Log count mismatch",
                "expected": expected_total,
                "found": len(logs),
                "explanation": "Expected log count does not match observed count. This indicates truncation or deletion.",
                "steps": [
                    {
                        "step": 1,
                        "action": "Expected total entries",
                        "detail": str(expected_total)
                    },
                    {
                        "step": 2,
                        "action": "Observed total entries",
                        "detail": str(len(logs))
                    }
                ]
            })

        leaf_hashes: List[str] = []
        for i, entry in enumerate(logs):
            if entry.get("entry_number") != i + 1:
                tamper_detected = True
                tamper_type = TamperType.ENTRY_REORDERED
                tampering_report.append({
                    "entry": i + 1,
                    "issue": "Entry number mismatch",
                    "expected": i + 1,
                    "found": entry.get("entry_number"),
                    "explanation": "Entry numbers must be sequential. Reordering or deletion breaks the sequence.",
                    "steps": [
                        {
                            "step": 1,
                            "action": "Expected entry number",
                            "detail": str(i + 1)
                        },
                        {
                            "step": 2,
                            "action": "Observed entry number",
                            "detail": str(entry.get("entry_number"))
                        }
                    ]
                })

            diagnostics = self._compute_leaf_diagnostics(entry)
            if not diagnostics:
                tamper_detected = True
                tamper_type = TamperType.MULTIPLE_TAMPERING
                tampering_report.append({
                    "entry": i + 1,
                    "issue": "Missing integrity fields",
                    "explanation": "Cannot recompute leaf hash without encrypted data and nonce/iv.",
                    "steps": [
                        {
                            "step": 1,
                            "action": "Check encrypted_data and nonce/iv",
                            "detail": "Missing or invalid base64 value"
                        }
                    ]
                })
                continue

            recomputed_leaf = diagnostics.get("computed_leaf")
            stored_leaf = entry.get("merkle_leaf")
            if stored_leaf and recomputed_leaf != stored_leaf:
                tamper_detected = True
                if tamper_type == TamperType.NO_TAMPERING:
                    tamper_type = TamperType.ENTRY_MODIFIED
                else:
                    tamper_type = TamperType.MULTIPLE_TAMPERING
                tampering_report.append({
                    "entry": i + 1,
                    "issue": "Merkle leaf mismatch",
                    "computed_hash": recomputed_leaf,
                    "stored_hash": stored_leaf,
                    "explanation": "Leaf hashes are SHA256(ciphertext || nonce || metadata). Any change alters the hash.",
                    "math": {
                        "rule": "leaf = SHA256(ciphertext || nonce || metadata)",
                        "recomputed_leaf": recomputed_leaf,
                        "stored_leaf": stored_leaf
                    },
                    "steps": diagnostics.get("steps")
                })

            leaf_hashes.append(recomputed_leaf)

        _, recomputed_root = build_merkle_tree(leaf_hashes)
        merkle_steps = self._build_merkle_steps(leaf_hashes)
        expected_root = self.crypto_engine.merkle_root
        if expected_root and recomputed_root != expected_root:
            tamper_detected = True
            if tamper_type == TamperType.NO_TAMPERING:
                tamper_type = TamperType.FILE_REPLACED
            else:
                tamper_type = TamperType.MULTIPLE_TAMPERING
            tampering_report.append({
                "entry": "ALL",
                "issue": "Merkle root mismatch",
                "expected_root": expected_root,
                "found_root": recomputed_root,
                "explanation": "Merkle root is computed from all leaf hashes. A mismatch means the log set changed.",
                "steps": [
                    {
                        "step": 1,
                        "action": "Recompute leaf hashes",
                        "detail": f"{len(leaf_hashes)} leaves"
                    },
                    {
                        "step": 2,
                        "action": "Build Merkle tree",
                        "detail": "Pairwise SHA256 hashes until one root remains"
                    },
                    {
                        "step": 3,
                        "action": "Compare root",
                        "detail": f"expected {expected_root} vs recomputed {recomputed_root}"
                    }
                ],
                "root_steps": merkle_steps.get("levels"),
                "root_steps_truncated": merkle_steps.get("truncated")
            })

        status = "COMPROMISED" if tamper_detected else "VERIFIED"

        return {
            "status": status,
            "tamper_detected": tamper_detected,
            "tamper_type": tamper_type.value,
            "total_entries": len(logs),
            "compromised_entries": len(tampering_report),
            "message": self._generate_message(tamper_type, tampering_report),
            "explanation": self._generate_explanation(tamper_type),
            "proof_summary": {
                "leaf_rule": "leaf = SHA256(ciphertext || nonce || metadata)",
                "recomputed_root": recomputed_root,
                "expected_root": expected_root,
                "root_match": recomputed_root == expected_root,
                "expected_total": expected_total,
                "observed_total": len(logs),
                "root_steps": merkle_steps.get("levels"),
                "root_steps_truncated": merkle_steps.get("truncated")
            },
            "details": tampering_report
        }

    def verify_entry_proof(self, leaf_hash: str, proof: List[Dict[str, str]], root: str) -> bool:
        return verify_merkle_proof(leaf_hash, proof, root)
    
    def _generate_message(self, tamper_type: TamperType, details: List[Dict]) -> str:
        """Generate human-readable tampering message"""
        messages = {
            TamperType.NO_TAMPERING: "✓ Log Verified Successfully - No Tampering Detected",
            TamperType.ENTRY_MODIFIED: f"✗ Tampering Detected - {len(details)} entry(ies) modified",
            TamperType.ENTRY_DELETED: f"✗ Tampering Detected - {len(details)} entry(ies) deleted",
            TamperType.ENTRY_REORDERED: f"✗ Tampering Detected - Entries reordered",
            TamperType.FILE_REPLACED: "✗ Tampering Detected - Entire log file replaced",
            TamperType.PARTIAL_TRUNCATION: f"✗ Tampering Detected - Log partially truncated",
            TamperType.MULTIPLE_TAMPERING: "✗ Tampering Detected - Multiple tampering types detected"
        }
        return messages.get(tamper_type, "Unknown tampering type")

    def _generate_explanation(self, tamper_type: TamperType) -> str:
        explanations = {
            TamperType.NO_TAMPERING: "All recomputed hashes and the Merkle root match the stored values.",
            TamperType.ENTRY_MODIFIED: "A recomputed leaf hash does not match the stored leaf hash.",
            TamperType.ENTRY_DELETED: "A missing entry causes gaps or count mismatches in the log sequence.",
            TamperType.ENTRY_REORDERED: "Entry numbers are not sequential, indicating reordering.",
            TamperType.FILE_REPLACED: "The recomputed Merkle root differs from the stored root.",
            TamperType.PARTIAL_TRUNCATION: "Observed entries are fewer than expected, indicating truncation.",
            TamperType.MULTIPLE_TAMPERING: "Multiple integrity checks failed across the log set."
        }
        return explanations.get(tamper_type, "Integrity check failed for an unknown reason.")
    
    def simulate_entry_modification(self, logs: List[Dict], entry_number: int) -> List[Dict]:
        """
        Simulate modification of a log entry
        Args:
            logs: Original logs
            entry_number: Entry number to modify
        Returns:
            Modified logs
        """
        modified_logs = [log.copy() for log in logs]
        
        if 0 < entry_number <= len(modified_logs):
            idx = entry_number - 1
            entry = modified_logs[idx]
            
            # Tamper with encrypted data
            encrypted_bytes = base64.b64decode(entry["encrypted_data"])
            # Flip a byte in the middle
            tampered = bytearray(encrypted_bytes)
            if len(tampered) > 10:
                tampered[10] ^= 0xFF  # Flip bits
            entry["encrypted_data"] = base64.b64encode(bytes(tampered)).decode()
        
        return modified_logs
    
    def simulate_entry_deletion(self, logs: List[Dict], entry_number: int) -> List[Dict]:
        """
        Simulate deletion of a log entry
        Args:
            logs: Original logs
            entry_number: Entry number to delete
        Returns:
            Modified logs with entry removed
        """
        modified_logs = [log.copy() for log in logs]
        
        if 0 < entry_number <= len(modified_logs):
            modified_logs.pop(entry_number - 1)
            # Renumber entries
            for i, log in enumerate(modified_logs):
                log["entry_number"] = i + 1
        
        return modified_logs
    
    def simulate_entry_reordering(self, logs: List[Dict], entry1: int, entry2: int) -> List[Dict]:
        """
        Simulate reordering of log entries
        Args:
            logs: Original logs
            entry1: First entry to swap
            entry2: Second entry to swap
        Returns:
            Modified logs with entries swapped
        """
        modified_logs = [log.copy() for log in logs]
        
        if (0 < entry1 <= len(modified_logs) and 
            0 < entry2 <= len(modified_logs) and 
            entry1 != entry2):
            idx1, idx2 = entry1 - 1, entry2 - 1
            modified_logs[idx1], modified_logs[idx2] = modified_logs[idx2], modified_logs[idx1]
        
        return modified_logs
    
    def simulate_file_replacement(self) -> List[Dict]:
        """
        Simulate entire log file replacement
        Returns:
            New fake log chain
        """
        # Return a completely different log that doesn't match the original
        return []
    
    def simulate_truncation(self, logs: List[Dict], keep_count: int) -> List[Dict]:
        """
        Simulate log truncation
        Args:
            logs: Original logs
            keep_count: Number of entries to keep
        Returns:
            Truncated logs
        """
        return logs[:keep_count]
