"""
Merkle tree utilities for log integrity proofs.
"""

import hashlib
from typing import List, Tuple, Dict


def _hash_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _hash_pair(left: str, right: str) -> str:
    return _hash_bytes(bytes.fromhex(left) + bytes.fromhex(right))


def build_merkle_tree(leaf_hashes: List[str]) -> Tuple[List[List[str]], str]:
    if not leaf_hashes:
        return [], ""

    levels: List[List[str]] = [leaf_hashes]
    current = leaf_hashes

    while len(current) > 1:
        next_level: List[str] = []
        for i in range(0, len(current), 2):
            left = current[i]
            right = current[i + 1] if i + 1 < len(current) else current[i]
            next_level.append(_hash_pair(left, right))
        levels.append(next_level)
        current = next_level

    return levels, levels[-1][0]


def get_merkle_proof(levels: List[List[str]], index: int) -> List[Dict[str, str]]:
    proof: List[Dict[str, str]] = []
    if not levels:
        return proof

    idx = index
    for level in levels[:-1]:
        is_right_node = idx % 2 == 1
        if is_right_node:
            sibling_index = idx - 1
            position = "left"
        else:
            sibling_index = idx + 1 if idx + 1 < len(level) else idx
            position = "right"

        proof.append({
            "position": position,
            "hash": level[sibling_index]
        })
        idx = idx // 2

    return proof


def verify_merkle_proof(leaf_hash: str, proof: List[Dict[str, str]], root: str) -> bool:
    computed = leaf_hash
    for step in proof:
        position = step.get("position")
        sibling_hash = step.get("hash")
        if not sibling_hash:
            return False
        if position == "left":
            computed = _hash_pair(sibling_hash, computed)
        elif position == "right":
            computed = _hash_pair(computed, sibling_hash)
        else:
            return False
    return computed == root
