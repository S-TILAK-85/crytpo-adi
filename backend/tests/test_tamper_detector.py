import os
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from crypto_engine import CryptoEngine
from tamper_detector import TamperDetector


def test_tamper_detector_detects_modification():
    engine = CryptoEngine("test-master-key", crypto_suite="CHACHA20-POLY1305")
    engine.add_log_entry("ECU_001", "FAULT", "Brake pressure low")
    engine.add_log_entry("ECU_002", "ERROR", "Engine control fault")

    detector = TamperDetector(engine)
    clean_result = detector.verify_logs(engine.get_all_logs())
    assert clean_result["tamper_detected"] is False

    modified = detector.simulate_entry_modification(engine.get_all_logs(), 1)
    tampered_result = detector.verify_logs(modified)
    assert tampered_result["tamper_detected"] is True
