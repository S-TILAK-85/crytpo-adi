import os
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from crypto_engine import CryptoEngine


def test_crypto_engine_merkle_root_updates():
    engine = CryptoEngine("test-master-key", crypto_suite="CHACHA20-POLY1305")
    entry1 = engine.add_log_entry("ECU_001", "FAULT", "Brake pressure low")
    entry2 = engine.add_log_entry("ECU_002", "ERROR", "Engine control fault")

    assert engine.merkle_root
    assert len(engine.leaf_hashes) == 2
    assert entry1["merkle_leaf"] in engine.leaf_hashes
    assert entry2["merkle_root"] == engine.merkle_root
