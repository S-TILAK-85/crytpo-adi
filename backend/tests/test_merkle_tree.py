import hashlib
import os
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from merkle_tree import build_merkle_tree, get_merkle_proof, verify_merkle_proof


def test_merkle_tree_proof_roundtrip():
    leaves = [hashlib.sha256(f"leaf-{i}".encode()).hexdigest() for i in range(5)]
    levels, root = build_merkle_tree(leaves)
    assert root

    for idx, leaf in enumerate(leaves):
        proof = get_merkle_proof(levels, idx)
        assert verify_merkle_proof(leaf, proof, root)


def test_merkle_tree_empty():
    levels, root = build_merkle_tree([])
    assert levels == []
    assert root == ""
