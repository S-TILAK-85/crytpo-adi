"""
Flask API Backend for Secure Automotive Log System
RESTful API endpoints for logging, verification, and attack simulation
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from crypto_engine import CryptoEngine
from tamper_detector import TamperDetector
from merkle_tree import get_merkle_proof
from anomaly_detector import AnomalyDetector
import json
import os
from typing import Dict, List
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Global instances
crypto_engine = None
tamper_detector = None
anomaly_detector = None

attack_state = {
    "stack": [],
    "last_updated": None
}


def initialize_system():
    """Initialize cryptographic system"""
    global crypto_engine, tamper_detector, anomaly_detector
    crypto_engine = CryptoEngine()
    tamper_detector = TamperDetector(crypto_engine)
    anomaly_detector = AnomalyDetector()
    attack_state["stack"] = []
    attack_state["last_updated"] = None


def _apply_attack_stack(logs: List[Dict]) -> List[Dict]:
    working = [log.copy() for log in logs]
    for attack in attack_state["stack"]:
        attack_type = attack.get("attack_type")
        params = attack.get("params", {})
        if attack_type == "ENTRY_MODIFICATION":
            working = tamper_detector.simulate_entry_modification(
                working,
                int(params.get("entry_number", 1))
            )
        elif attack_type == "ENTRY_DELETION":
            working = tamper_detector.simulate_entry_deletion(
                working,
                int(params.get("entry_number", 1))
            )
        elif attack_type == "ENTRY_REORDERING":
            working = tamper_detector.simulate_entry_reordering(
                working,
                int(params.get("entry1", 1)),
                int(params.get("entry2", 2))
            )
        elif attack_type == "TRUNCATION":
            working = tamper_detector.simulate_truncation(
                working,
                int(params.get("keep_count", 1))
            )
    return working


def _get_active_logs() -> List[Dict]:
    base_logs = crypto_engine.get_all_logs()
    if not attack_state["stack"]:
        return base_logs
    return _apply_attack_stack(base_logs)


def _record_attack(attack_type: str, params: Dict, verification_result: Dict) -> Dict:
    attack_record = {
        "id": len(attack_state["stack"]) + 1,
        "attack_type": attack_type,
        "params": params,
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "verification_status": verification_result.get("status"),
        "tamper_type": verification_result.get("tamper_type"),
        "compromised_entries": verification_result.get("compromised_entries"),
        "details": verification_result.get("details", [])[:6]
    }
    attack_state["stack"].append(attack_record)
    attack_state["last_updated"] = attack_record["timestamp"]
    return attack_record


def _novelty_catalog() -> List[Dict[str, str]]:
    example = None
    if crypto_engine and crypto_engine.logs:
        entry = crypto_engine.logs[0]
        example = {
            "entry_number": entry.get("entry_number"),
            "event_type": entry.get("event_type"),
            "ecu_id": entry.get("ecu_id"),
            "merkle_leaf": entry.get("merkle_leaf"),
            "merkle_root": entry.get("merkle_root"),
            "nonce_or_iv": entry.get("nonce_or_iv")
        }

    return [
        {
            "id": "merkle-integrity",
            "title": "Merkle Tree Integrity",
            "novelty": "O(log n) inclusion proofs for each log entry with a single root anchor.",
            "details": [
                "Each entry is hashed into a Merkle leaf using ciphertext, nonce, and metadata.",
                "The Merkle root anchors the entire log set and can be verified later.",
                "Proofs show membership without revealing other entries."
            ],
            "math": "leaf = SHA256(ciphertext || nonce || metadata); root = Merkle(leafs)",
            "example": (
                f"Entry #{example['entry_number']} from {example['ecu_id']} ({example['event_type']}) produces leaf {example['merkle_leaf'][:16]}..."
                if example else
                "Example: leaf = SHA256(ciphertext || nonce || metadata), then root = Merkle(leafs)."
            ),
            "example_steps": [
                "Compute metadata JSON with entry_number, timestamp, ecu_id, event_type, message_length, event_severity.",
                "Concatenate ciphertext || nonce || metadata bytes.",
                "Apply SHA-256 to get the leaf hash.",
                "Hash pairs of leaves upward until one root remains."
            ],
            "why_better": "Detects tampering without scanning full history and enables selective disclosure."
        },
        {
            "id": "aead",
            "title": "ChaCha20-Poly1305 AEAD",
            "novelty": "Single-pass authenticated encryption with a unique nonce per entry.",
            "details": [
                "Encrypts and authenticates the log in one operation.",
                "Rejects tampered ciphertext automatically during decryption.",
                "Nonces are random to avoid reuse."
            ],
            "math": "ciphertext = AEAD_Encrypt(key, nonce, plaintext)",
            "example": "Example: nonce is 12 bytes, ciphertext includes authentication tag.",
            "example_steps": [
                "Generate random 12-byte nonce.",
                "Encrypt plaintext with ChaCha20-Poly1305.",
                "Store ciphertext and nonce for verification."
            ],
            "why_better": "Integrity and confidentiality in one step, safer than legacy CBC."
        },
        {
            "id": "forward-security",
            "title": "Forward-Secure Key Evolution",
            "novelty": "Keys evolve per entry to limit blast radius.",
            "details": [
                "Each log entry uses a new derived key.",
                "Past keys are never reused.",
                "Keeps historical logs safe even if a current key leaks."
            ],
            "math": "K_{t+1} = HMAC(master, t+1)",
            "example": "Example: generation 5 uses K_5, generation 6 uses K_6.",
            "example_steps": [
                "Start with master key.",
                "Derive K_t using HMAC with the generation index.",
                "Discard K_t after use and move to K_{t+1}."
            ],
            "why_better": "Compromising a key does not expose past logs."
        },
        {
            "id": "tee",
            "title": "Software TEE Adapter",
            "novelty": "Key derivation isolated in a software enclave.",
            "details": [
                "Simulates a trusted execution boundary for key ops.",
                "Separates crypto secrets from app memory.",
                "Provides attestation metadata for verification."
            ],
            "math": "K_t = HMAC(TEE_key, t)",
            "example": "Example: TEE derives K_t without exposing TEE_key to application code.",
            "example_steps": [
                "TEE stores the master secret.",
                "TEE computes HMAC for generation t.",
                "Application uses derived key, never sees master secret."
            ],
            "why_better": "Separates key material from app logic for defense-in-depth."
        },
        {
            "id": "cross-ecu",
            "title": "Cross-ECU Correlation",
            "novelty": "Snapshot roots across ECU chains for correlation.",
            "details": [
                "Each ECU maintains its own chain hash.",
                "Snapshots combine ECU hashes into a correlation root.",
                "Detects missing segments across multiple ECUs."
            ],
            "math": "root_sync = Merkle( SHA256(ECU_i || hash_i) )",
            "example": "Example: ECU_001 and ECU_002 hashes are merged into one snapshot root.",
            "example_steps": [
                "Compute per-ECU hash for current entry.",
                "Sort ECU hashes and hash ECU_id || hash.",
                "Build Merkle root across all ECU hash leaves."
            ],
            "why_better": "Proves multi-ECU consistency and detects missing segments."
        },
        {
            "id": "anomaly",
            "title": "Anomaly Detection",
            "novelty": "Isolation Forest flags unusual sequences.",
            "details": [
                "Features include event type, ECU id, message length, time delta, and severity.",
                "Flags statistically rare patterns.",
                "Complements integrity checks with behavior analysis."
            ],
            "math": "score = IsolationForest(features)",
            "example": "Example: sudden ECU change + extreme message length can be flagged.",
            "example_steps": [
                "Map log fields to numeric feature vector.",
                "Compute Isolation Forest decision score.",
                "Flag entry if score indicates anomaly."
            ],
            "why_better": "Finds subtle irregularities beyond hash integrity checks."
        }
    ]


def _issue_breakdown(details: List[Dict]) -> Dict[str, int]:
    breakdown: Dict[str, int] = {}
    for detail in details:
        issue = detail.get("issue", "Unknown")
        breakdown[issue] = breakdown.get(issue, 0) + 1
    return breakdown


def _human_summary(result: Dict) -> str:
    details = result.get("details", [])
    if not result.get("tamper_detected"):
        return "No integrity issues detected. All hashes and the Merkle root match."

    breakdown = _issue_breakdown(details)
    total = sum(breakdown.values()) or result.get("compromised_entries", len(details))
    issue_list = ", ".join([f"{issue} ({count})" for issue, count in breakdown.items()])
    if not issue_list:
        issue_list = "Unknown issues"
    return f"Detected {total} issue(s): {issue_list}."


def _build_markdown_report(result: Dict) -> str:
    lines = []
    details = result.get("details", [])
    breakdown = result.get("issue_breakdown", _issue_breakdown(details))

    lines.append("# Verification Report")
    lines.append("")
    lines.append(f"- Status: {result.get('status')}")
    lines.append(f"- Tamper Type: {result.get('tamper_type')}")
    lines.append(f"- Total Entries: {result.get('total_entries')}")
    lines.append(f"- Compromised Entries: {result.get('compromised_entries')}")
    lines.append("")
    lines.append("## Plain-language summary")
    lines.append(result.get("human_summary", ""))
    lines.append("")
    lines.append("## Issue breakdown")
    if breakdown:
        for issue, count in breakdown.items():
            lines.append(f"- {issue}: {count}")
    else:
        lines.append("- No issues detected")

    proof = result.get("proof_summary", {})
    lines.append("")
    lines.append("## Proof summary")
    lines.append(f"- Leaf rule: {proof.get('leaf_rule')}")
    lines.append(f"- Expected root: {proof.get('expected_root')}")
    lines.append(f"- Recomputed root: {proof.get('recomputed_root')}")
    lines.append(f"- Root match: {proof.get('root_match')}")
    lines.append(f"- Expected entries: {proof.get('expected_total')}")
    lines.append(f"- Observed entries: {proof.get('observed_total')}")

    lines.append("")
    lines.append("## Detailed findings")
    if not details:
        lines.append("- No findings.")
    for index, detail in enumerate(details, start=1):
        lines.append("")
        lines.append(f"### Finding {index}: {detail.get('issue')}")
        lines.append(f"- Entry: {detail.get('entry')}")
        if detail.get("explanation"):
            lines.append(f"- Why: {detail.get('explanation')}")
        if detail.get("steps"):
            lines.append("- Steps:")
            for step in detail.get("steps", []):
                action = step.get("action", "Step")
                detail_text = step.get("detail", "")
                lines.append(f"  - {action}: {detail_text}")
        if detail.get("math"):
            lines.append("- Math:")
            math = detail.get("math")
            for key, value in math.items():
                lines.append(f"  - {key}: {value}")
        if detail.get("root_steps"):
            lines.append("- Merkle root steps (subset):")
            for level in detail.get("root_steps", []):
                lines.append(f"  - Level {level.get('level')}")
                for pair in level.get("pairs", []):
                    lines.append(f"    - {pair.get('equation')} = {pair.get('parent')}")
            if detail.get("root_steps_truncated"):
                lines.append("  - Note: Steps truncated for brevity.")

    lines.append("")
    lines.append("## Raw JSON")
    lines.append("```json")
    lines.append(json.dumps(result, indent=2))
    lines.append("```")

    return "\n".join(lines)


@app.route('/api/system/init', methods=['POST'])
def init_system():
    """Initialize or reinitialize the system"""
    global crypto_engine, tamper_detector, anomaly_detector
    
    data = request.json or {}
    master_key = data.get('master_key')
    crypto_suite = data.get('crypto_suite', 'CHACHA20-POLY1305')
    
    crypto_engine = CryptoEngine(master_key, crypto_suite=crypto_suite)
    tamper_detector = TamperDetector(crypto_engine)
    anomaly_detector = AnomalyDetector()
    attack_state["stack"] = []
    attack_state["last_updated"] = None
    
    return jsonify({
        "status": "success",
        "message": "System initialized",
        "key_generation": crypto_engine.key_generation,
        "total_logs": len(crypto_engine.logs),
        "crypto_suite": crypto_engine.crypto_suite,
        "merkle_root": crypto_engine.merkle_root,
        "tee_status": crypto_engine.tee_adapter.get_status()
    })


@app.route('/api/system/status', methods=['GET'])
def system_status():
    """Get system status"""
    if crypto_engine is None:
        return jsonify({"error": "System not initialized"}), 400
    
    active_logs = _get_active_logs()

    return jsonify({
        "initialized": True,
        "total_logs": len(crypto_engine.logs),
        "active_logs": len(active_logs),
        "key_generation": crypto_engine.key_generation,
        "crypto_suite": crypto_engine.crypto_suite,
        "merkle_root": crypto_engine.merkle_root,
        "master_key": crypto_engine.master_key[:16] + "...",  # Partially masked
        "tee_status": crypto_engine.tee_adapter.get_status(),
        "correlation_snapshots": len(crypto_engine.correlation_snapshots),
        "tamper_mode": bool(attack_state["stack"]),
        "attack_stack_count": len(attack_state["stack"]),
        "attack_last_updated": attack_state["last_updated"]
    })


@app.route('/api/logs/add', methods=['POST'])
def add_log():
    """Add a new log entry"""
    if crypto_engine is None:
        return jsonify({"error": "System not initialized"}), 400
    
    data = request.json or {}
    
    # Validate required fields
    required_fields = ['ecu_id', 'event_type', 'message']
    if not all(field in data for field in required_fields):
        return jsonify({"error": "Missing required fields"}), 400
    
    try:
        entry = crypto_engine.add_log_entry(
            ecu_id=data['ecu_id'],
            event_type=data['event_type'],
            message=data['message']
        )
        
        return jsonify({
            "status": "success",
            "message": "Log entry added",
            "entry": entry,
            "total_logs": len(crypto_engine.logs)
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route('/api/logs/all', methods=['GET'])
def get_all_logs():
    """Get all log entries"""
    if crypto_engine is None:
        return jsonify({"error": "System not initialized"}), 400

    logs = _get_active_logs()
    
    return jsonify({
        "total_logs": len(crypto_engine.logs),
        "active_logs": len(logs),
        "tamper_mode": bool(attack_state["stack"]),
        "attack_stack": attack_state["stack"],
        "logs": logs
    })


@app.route('/api/logs/export', methods=['GET'])
def export_logs():
    """Export all logs with metadata"""
    if crypto_engine is None:
        return jsonify({"error": "System not initialized"}), 400

    active_logs = _get_active_logs()
    export_data = crypto_engine.export_logs()
    export_data["active_logs"] = active_logs
    export_data["active_total"] = len(active_logs)
    export_data["tamper_mode"] = bool(attack_state["stack"])
    export_data["attack_stack"] = attack_state["stack"]
    return jsonify(export_data)


@app.route('/api/verify/logs', methods=['POST'])
def verify_logs():
    """Verify logs for tampering"""
    if crypto_engine is None or tamper_detector is None:
        return jsonify({"error": "System not initialized"}), 400
    
    data = request.json or {}
    logs = data.get('logs')
    if logs is None:
        logs = _get_active_logs()
    
    result = tamper_detector.verify_logs(logs)
    result["issue_breakdown"] = _issue_breakdown(result.get("details", []))
    result["human_summary"] = _human_summary(result)
    result["tamper_mode"] = bool(attack_state["stack"])
    return jsonify(result)


@app.route('/api/verify/report', methods=['POST'])
def verify_report():
    if crypto_engine is None or tamper_detector is None:
        return jsonify({"error": "System not initialized"}), 400

    data = request.json or {}
    logs = data.get('logs')
    if logs is None:
        logs = _get_active_logs()

    result = tamper_detector.verify_logs(logs)
    result["issue_breakdown"] = _issue_breakdown(result.get("details", []))
    result["human_summary"] = _human_summary(result)
    report_markdown = _build_markdown_report(result)

    return jsonify({
        "verification": result,
        "report_summary": result["human_summary"],
        "report_markdown": report_markdown
    })


def _role_policy(role: str) -> Dict[str, List[str]]:
    role_map = {
        "insurer": ["CRASH", "DEPLOY"],
        "oem": ["FAULT", "ERROR", "DTC"],
        "regulator": ["FAULT", "ERROR", "DTC", "CRASH", "DEPLOY"],
        "owner": ["FAULT", "ERROR", "DTC", "CRASH", "DEPLOY"]
    }
    return role_map.get(role, [])


@app.route('/api/verify/entry', methods=['POST'])
def verify_entry():
    """Verify a single entry using Merkle proof and selective disclosure."""
    if crypto_engine is None or tamper_detector is None:
        return jsonify({"error": "System not initialized"}), 400

    data = request.json or {}
    entry_number = int(data.get('entry_number', 0))
    role = (data.get('role') or "").lower()

    active_logs = _get_active_logs()
    if entry_number <= 0 or entry_number > len(active_logs):
        return jsonify({"error": "Invalid entry number"}), 400

    entry = active_logs[entry_number - 1]
    allowed_events = _role_policy(role)
    if not allowed_events:
        return jsonify({"error": "Unknown or unauthorized role"}), 403

    event_type = entry.get("event_type")
    if event_type not in allowed_events:
        return jsonify({
            "error": "Role not authorized for this event type",
            "allowed_events": allowed_events,
            "entry_event_type": event_type
        }), 403

    proof = get_merkle_proof(crypto_engine.merkle_levels, entry_number - 1)
    verified = tamper_detector.verify_entry_proof(entry.get("merkle_leaf"), proof, crypto_engine.merkle_root)

    disclosed_entry = {
        "entry_number": entry.get("entry_number"),
        "timestamp": entry.get("timestamp"),
        "ecu_id": entry.get("ecu_id"),
        "event_type": entry.get("event_type"),
        "message_length": entry.get("message_length"),
        "event_severity": entry.get("event_severity"),
        "encrypted_data": entry.get("encrypted_data"),
        "nonce_or_iv": entry.get("nonce_or_iv")
    }

    return jsonify({
        "status": "VERIFIED" if verified else "COMPROMISED",
        "verified": verified,
        "role": role,
        "disclosed_entry": disclosed_entry,
        "merkle_root": crypto_engine.merkle_root,
        "merkle_proof": proof,
        "tamper_mode": bool(attack_state["stack"]),
        "proof_explanation": {
            "leaf_rule": "leaf = SHA256(ciphertext || nonce || metadata)",
            "proof_rule": "Start with leaf, hash with siblings per position to recompute root",
            "root_rule": "root = Merkle(leafs)",
            "verified": verified,
            "steps": [
                "Recompute leaf hash from ciphertext, nonce, and metadata.",
                "Apply Merkle proof steps in order to compute the root.",
                "Compare computed root with stored root."
            ]
        }
    })


@app.route('/api/anomaly/scan', methods=['POST'])
def scan_anomalies():
    """Run ML-based anomaly detection on logs."""
    if crypto_engine is None or anomaly_detector is None:
        return jsonify({"error": "System not initialized"}), 400

    data = request.json or {}
    logs = data.get('logs')
    if logs is None:
        logs = _get_active_logs()

    anomalies, stats = anomaly_detector.detect(logs)
    integrity_result = tamper_detector.verify_logs(logs)
    integrity_anomalies = []
    for detail in integrity_result.get("details", []):
        entry_number = detail.get("entry")
        if entry_number == "ALL":
            continue
        integrity_anomalies.append({
            "entry_number": entry_number,
            "reason": detail.get("issue"),
            "source": "integrity_check",
            "details": detail,
            "explanation": detail.get("explanation"),
            "steps": detail.get("steps")
        })

    merged = {}
    for item in anomalies:
        entry_number = item.get("entry_number")
        merged[entry_number] = {
            **item,
            "source": "ml_model",
            "explanation": "Isolation Forest flagged this entry as statistically unusual."
        }
    for item in integrity_anomalies:
        entry_number = item.get("entry_number")
        if entry_number in merged:
            merged[entry_number]["integrity_issue"] = item.get("details")
            merged[entry_number]["reason"] = merged[entry_number].get("reason", "ml_model_flag") + "; integrity_check"
            merged[entry_number]["explanation"] = "Integrity mismatch between recomputed and stored hashes."
            merged[entry_number]["steps"] = item.get("steps")
        else:
            merged[entry_number] = item

    combined_anomalies = sorted(merged.values(), key=lambda x: x.get("entry_number") or 0)
    stats = {
        "anomalies": len(combined_anomalies),
        "total": stats.get("total", len(logs)),
        "integrity_issues": len(integrity_anomalies),
        "ml_anomalies": stats.get("anomalies", 0)
    }
    return jsonify({
        "status": "ANOMALIES_DETECTED" if combined_anomalies else "CLEAN",
        "anomalies": combined_anomalies,
        "stats": stats,
        "integrity_summary": integrity_result
    })


@app.route('/api/novelty/summary', methods=['GET'])
def novelty_summary():
    return jsonify({
        "novelties": _novelty_catalog(),
        "proof_note": "Math summaries show the exact rules used by the backend."
    })


@app.route('/api/tee/status', methods=['GET'])
def tee_status():
    if crypto_engine is None:
        return jsonify({"error": "System not initialized"}), 400
    return jsonify(crypto_engine.tee_adapter.get_status())


@app.route('/api/cross-ecu/status', methods=['GET'])
def cross_ecu_status():
    if crypto_engine is None:
        return jsonify({"error": "System not initialized"}), 400

    last_snapshot = crypto_engine.correlation_snapshots[-1] if crypto_engine.correlation_snapshots else None
    return jsonify({
        "snapshots": len(crypto_engine.correlation_snapshots),
        "last_snapshot": last_snapshot,
        "ecu_hashes": crypto_engine.ecu_hashes
    })


@app.route('/api/attack/modify', methods=['POST'])
def simulate_modification():
    """Simulate entry modification attack"""
    if crypto_engine is None or tamper_detector is None:
        return jsonify({"error": "System not initialized"}), 400
    
    data = request.json or {}
    entry_number = int(data.get('entry_number', 1))
    
    if not crypto_engine.logs:
        return jsonify({"error": "No logs available"}), 400
    
    # Simulate modification
    modified_logs = tamper_detector.simulate_entry_modification(
        _get_active_logs(),
        entry_number
    )
    
    # Verify modified logs
    result = tamper_detector.verify_logs(modified_logs)
    
    attack_record = _record_attack(
        "ENTRY_MODIFICATION",
        {"entry_number": entry_number},
        result
    )

    return jsonify({
        "attack_type": "ENTRY_MODIFICATION",
        "target_entry": entry_number,
        "verification_result": result,
        "tampered_logs": modified_logs,
        "attack_record": attack_record,
        "attack_stack": attack_state["stack"]
    })


@app.route('/api/attack/delete', methods=['POST'])
def simulate_deletion():
    """Simulate entry deletion attack"""
    if crypto_engine is None or tamper_detector is None:
        return jsonify({"error": "System not initialized"}), 400
    
    data = request.json or {}
    entry_number = int(data.get('entry_number', 1))
    
    if not crypto_engine.logs:
        return jsonify({"error": "No logs available"}), 400
    
    # Simulate deletion
    modified_logs = tamper_detector.simulate_entry_deletion(
        _get_active_logs(),
        entry_number
    )
    
    # Verify modified logs
    result = tamper_detector.verify_logs(modified_logs)
    
    attack_record = _record_attack(
        "ENTRY_DELETION",
        {"entry_number": entry_number},
        result
    )

    return jsonify({
        "attack_type": "ENTRY_DELETION",
        "target_entry": entry_number,
        "verification_result": result,
        "tampered_logs": modified_logs,
        "attack_record": attack_record,
        "attack_stack": attack_state["stack"]
    })


@app.route('/api/attack/reorder', methods=['POST'])
def simulate_reordering():
    """Simulate entry reordering attack"""
    if crypto_engine is None or tamper_detector is None:
        return jsonify({"error": "System not initialized"}), 400
    
    data = request.json or {}
    entry1 = int(data.get('entry1', 1))
    entry2 = int(data.get('entry2', 2))
    
    if not crypto_engine.logs:
        return jsonify({"error": "No logs available"}), 400
    
    # Simulate reordering
    modified_logs = tamper_detector.simulate_entry_reordering(
        _get_active_logs(),
        entry1,
        entry2
    )
    
    # Verify modified logs
    result = tamper_detector.verify_logs(modified_logs)
    
    attack_record = _record_attack(
        "ENTRY_REORDERING",
        {"entry1": entry1, "entry2": entry2},
        result
    )

    return jsonify({
        "attack_type": "ENTRY_REORDERING",
        "swapped_entries": [entry1, entry2],
        "verification_result": result,
        "tampered_logs": modified_logs,
        "attack_record": attack_record,
        "attack_stack": attack_state["stack"]
    })


@app.route('/api/attack/truncate', methods=['POST'])
def simulate_truncation():
    """Simulate log truncation attack"""
    if crypto_engine is None or tamper_detector is None:
        return jsonify({"error": "System not initialized"}), 400
    
    data = request.json or {}
    keep_count = int(data.get('keep_count', 1))
    
    if not crypto_engine.logs:
        return jsonify({"error": "No logs available"}), 400
    
    # Simulate truncation
    modified_logs = tamper_detector.simulate_truncation(
        _get_active_logs(),
        keep_count
    )
    
    # Verify modified logs
    result = tamper_detector.verify_logs(modified_logs)
    
    attack_record = _record_attack(
        "TRUNCATION",
        {"keep_count": keep_count},
        result
    )

    return jsonify({
        "attack_type": "TRUNCATION",
        "kept_entries": keep_count,
        "verification_result": result,
        "tampered_logs": modified_logs,
        "attack_record": attack_record,
        "attack_stack": attack_state["stack"]
    })


@app.route('/api/attack/history', methods=['GET'])
def attack_history():
    if crypto_engine is None:
        return jsonify({"error": "System not initialized"}), 400

    active_logs = _get_active_logs()
    return jsonify({
        "attack_stack": attack_state["stack"],
        "tamper_mode": bool(attack_state["stack"]),
        "active_logs": len(active_logs),
        "last_updated": attack_state["last_updated"]
    })


@app.route('/api/attack/reset', methods=['POST'])
def reset_attacks():
    if crypto_engine is None:
        return jsonify({"error": "System not initialized"}), 400

    attack_state["stack"] = []
    attack_state["last_updated"] = None

    return jsonify({
        "status": "success",
        "message": "Attack stack cleared",
        "tamper_mode": False
    })


@app.route('/api/system/reset', methods=['POST'])
def reset_system():
    global crypto_engine, tamper_detector, anomaly_detector
    if crypto_engine is None:
        initialize_system()
    else:
        master_key = crypto_engine.master_key
        crypto_suite = crypto_engine.crypto_suite
        crypto_engine = CryptoEngine(master_key, crypto_suite=crypto_suite)
        tamper_detector = TamperDetector(crypto_engine)
        anomaly_detector = AnomalyDetector()

    attack_state["stack"] = []
    attack_state["last_updated"] = None

    return jsonify({
        "status": "success",
        "message": "System reset",
        "key_generation": crypto_engine.key_generation,
        "total_logs": len(crypto_engine.logs),
        "crypto_suite": crypto_engine.crypto_suite,
        "merkle_root": crypto_engine.merkle_root,
        "tee_status": crypto_engine.tee_adapter.get_status()
    })


@app.route('/api/demo/populate', methods=['POST'])
def populate_demo_data():
    """Populate system with demo log entries"""
    if crypto_engine is None:
        return jsonify({"error": "System not initialized"}), 400
    
    demo_logs = [
        {
            "ecu_id": "ECU_001",
            "event_type": "FAULT",
            "message": "Brake system pressure too low"
        },
        {
            "ecu_id": "ECU_002",
            "event_type": "ERROR",
            "message": "Engine control failure detected"
        },
        {
            "ecu_id": "ECU_003",
            "event_type": "DEPLOY",
            "message": "Airbag deployment event triggered"
        },
        {
            "ecu_id": "ECU_001",
            "event_type": "DTC",
            "message": "Diagnostic Trouble Code P0300"
        },
        {
            "ecu_id": "ECU_004",
            "event_type": "CRASH",
            "message": "Crash event detected - Impact severity: High"
        }
    ]
    
    entries = []
    for log_data in demo_logs:
        entry = crypto_engine.add_log_entry(
            ecu_id=log_data['ecu_id'],
            event_type=log_data['event_type'],
            message=log_data['message']
        )
        entries.append(entry)
    
    return jsonify({
        "status": "success",
        "message": f"Added {len(entries)} demo entries",
        "entries_added": len(entries),
        "total_logs": len(crypto_engine.logs)
    })


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "timestamp": datetime.now().isoformat()
    })


if __name__ == '__main__':
    initialize_system()
    app.run(debug=True, port=5000, host='0.0.0.0')
