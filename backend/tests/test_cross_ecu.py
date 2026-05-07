import os
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from crypto_engine import CryptoEngine


def test_cross_ecu_snapshots_created():
    engine = CryptoEngine("test-master-key", crypto_suite="CHACHA20-POLY1305")
    engine.sync_interval = 2

    engine.add_log_entry("ECU_001", "FAULT", "Brake pressure low")
    engine.add_log_entry("ECU_002", "ERROR", "Engine control fault")

    assert len(engine.correlation_snapshots) == 1
    snapshot = engine.correlation_snapshots[0]
    assert "correlation_root" in snapshot
