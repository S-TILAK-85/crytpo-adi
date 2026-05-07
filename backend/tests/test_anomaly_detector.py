import os
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from anomaly_detector import AnomalyDetector


def test_anomaly_detector_runs():
    logs = []
    for i in range(12):
        logs.append({
            "entry_number": i + 1,
            "timestamp": "2025-01-01T00:00:00",
            "ecu_id": f"ECU_00{i % 3 + 1}",
            "event_type": "FAULT" if i % 2 == 0 else "ERROR",
            "message_length": 40,
            "event_severity": 3
        })

    detector = AnomalyDetector()
    anomalies, stats = detector.detect(logs)
    assert stats["total"] == len(logs)
    assert isinstance(anomalies, list)
