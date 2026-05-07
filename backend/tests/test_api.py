import json
import os
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app import app


def test_api_init_add_and_verify_entry():
    app.testing = True
    client = app.test_client()

    init_response = client.post('/api/system/init', json={"crypto_suite": "CHACHA20-POLY1305"})
    assert init_response.status_code == 200

    add_response = client.post('/api/logs/add', json={
        "ecu_id": "ECU_001",
        "event_type": "CRASH",
        "message": "Crash event detected"
    })
    assert add_response.status_code == 200

    verify_response = client.post('/api/verify/entry', json={
        "entry_number": 1,
        "role": "insurer"
    })
    assert verify_response.status_code == 200
    payload = json.loads(verify_response.data.decode())
    assert payload["verified"] is True
