"""
Lightweight ML-based anomaly detector for log sequences.
"""

from datetime import datetime
from typing import Dict, List, Tuple

import numpy as np
from sklearn.ensemble import IsolationForest


EVENT_TYPE_MAP = {
    "FAULT": 1,
    "ERROR": 2,
    "DEPLOY": 3,
    "DTC": 4,
    "CRASH": 5
}


def _ecu_to_int(ecu_id: str) -> int:
    if not ecu_id:
        return 0
    if "_" in ecu_id:
        tail = ecu_id.split("_")[-1]
        if tail.isdigit():
            return int(tail)
    return abs(hash(ecu_id)) % 1000


def _parse_timestamp(timestamp: str) -> datetime:
    if not timestamp:
        return datetime.utcfromtimestamp(0)
    try:
        return datetime.fromisoformat(timestamp)
    except ValueError:
        return datetime.utcfromtimestamp(0)


class AnomalyDetector:
    def __init__(self, contamination: float = 0.1, random_state: int = 42):
        self.model = IsolationForest(
            contamination=contamination,
            random_state=random_state,
            n_estimators=150
        )
        self._fitted = False

    def _extract_features(self, logs: List[Dict]) -> np.ndarray:
        features: List[List[float]] = []
        last_ts = None
        for entry in logs:
            ts = _parse_timestamp(entry.get("timestamp"))
            delta = 0.0
            if last_ts is not None:
                delta = max((ts - last_ts).total_seconds(), 0.0)
            last_ts = ts

            event_code = EVENT_TYPE_MAP.get(entry.get("event_type"), 0)
            ecu_code = _ecu_to_int(entry.get("ecu_id"))
            message_length = float(entry.get("message_length", 0))
            severity = float(entry.get("event_severity", 0))

            features.append([event_code, ecu_code, message_length, delta, severity])
        if not features:
            return np.empty((0, 5))
        return np.array(features, dtype=float)

    def _extract_feature_details(self, logs: List[Dict]) -> List[Dict]:
        details: List[Dict] = []
        last_ts = None
        for entry in logs:
            ts = _parse_timestamp(entry.get("timestamp"))
            delta = 0.0
            if last_ts is not None:
                delta = max((ts - last_ts).total_seconds(), 0.0)
            last_ts = ts

            event_type = entry.get("event_type")
            event_code = EVENT_TYPE_MAP.get(event_type, 0)
            ecu_id = entry.get("ecu_id")
            ecu_code = _ecu_to_int(ecu_id)
            message_length = float(entry.get("message_length", 0))
            severity = float(entry.get("event_severity", 0))

            details.append({
                "event_type": event_type,
                "event_code": event_code,
                "ecu_id": ecu_id,
                "ecu_code": ecu_code,
                "message_length": message_length,
                "delta_seconds": delta,
                "severity": severity
            })
        return details

    def _synthetic_training_data(self, count: int = 200) -> np.ndarray:
        rng = np.random.default_rng(42)
        event_code = rng.integers(1, 6, size=count)
        ecu_code = rng.integers(1, 10, size=count)
        message_length = rng.normal(40, 15, size=count).clip(5, 120)
        delta = rng.exponential(scale=2.0, size=count).clip(0, 20)
        severity = rng.integers(1, 6, size=count)

        return np.column_stack([event_code, ecu_code, message_length, delta, severity]).astype(float)

    def fit(self, logs: List[Dict]) -> None:
        features = self._extract_features(logs)
        if features.shape[0] < 10:
            features = self._synthetic_training_data()
        self.model.fit(features)
        self._fitted = True

    def detect(self, logs: List[Dict]) -> Tuple[List[Dict], Dict[str, float]]:
        if not self._fitted:
            self.fit(logs)
        feature_details = self._extract_feature_details(logs)
        features = self._extract_features(logs)
        if features.shape[0] == 0:
            return [], {"anomalies": 0, "total": 0}

        scores = self.model.decision_function(features)
        predictions = self.model.predict(features)

        anomalies: List[Dict] = []
        for entry, score, pred, detail in zip(logs, scores, predictions, feature_details):
            if pred == -1:
                anomalies.append({
                    "entry_number": entry.get("entry_number"),
                    "ecu_id": entry.get("ecu_id"),
                    "event_type": entry.get("event_type"),
                    "timestamp": entry.get("timestamp"),
                    "anomaly_score": float(score),
                    "reason": "ml_model_flag",
                    "feature_vector": detail,
                    "steps": [
                        {
                            "step": 1,
                            "action": "Map event type to code",
                            "detail": f"{detail.get('event_type')} -> {detail.get('event_code')}"
                        },
                        {
                            "step": 2,
                            "action": "Map ECU id to numeric code",
                            "detail": f"{detail.get('ecu_id')} -> {detail.get('ecu_code')}"
                        },
                        {
                            "step": 3,
                            "action": "Measure message length",
                            "detail": str(detail.get("message_length"))
                        },
                        {
                            "step": 4,
                            "action": "Compute time delta (seconds)",
                            "detail": str(detail.get("delta_seconds"))
                        },
                        {
                            "step": 5,
                            "action": "Use event severity",
                            "detail": str(detail.get("severity"))
                        },
                        {
                            "step": 6,
                            "action": "Isolation Forest score",
                            "detail": str(float(score))
                        }
                    ]
                })

        return anomalies, {"anomalies": len(anomalies), "total": len(logs)}
