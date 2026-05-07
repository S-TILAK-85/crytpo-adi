# System Architecture & Data Flow

## Complete System Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                     Web Browser (Port 3000)                          │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────────┐│
│  │                    React Dashboard                             ││
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       ││
│  │  │Dashboard │  │Log Mgr   │  │Verify    │  │Attack    │       ││
│  │  │📊        │  │📝        │  │✓         │  │⚔️        │       ││
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘       ││
│  │  ┌──────────────────────────────────────────────────────────┐   │
│  │  │         CSS Styling & State Management                  │   │
│  │  └──────────────────────────────────────────────────────────┘   │
│  └────────────────────────────────────────────────────────────────┘
│                              │
│                    HTTP/JSON │ (CORS Enabled)
│                              ▼
└──────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────┐
│                    Flask API Server (Port 5000)                      │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────────┐ │
│  │                    API Routes                                  │ │
│  │  System | Logs | Verify | Attack | Demo | Health              │ │
│  └────────────────────────────────────────────────────────────────┘ │
│                              │
│        ┌─────────────────────┼─────────────────────┐               │
│        ▼                     ▼                     ▼               │
│  ┌───────────────┐  ┌─────────────────┐  ┌──────────────────┐   │
│  │ Crypto Engine │  │ Tamper Detector │  │ Log Storage      │   │
│  │               │  │                 │  │ (In-Memory)      │   │
│  │ • Encryption  │  │ • Verification  │  │ • Entry list     │   │
│  │ • Merkle Tree │  │ • Classification│  │ • Metadata       │   │
│  │ • Key Evol.   │  │ • Attack Sim    │  │ • JSON exports   │   │
│  └───────────────┘  └─────────────────┘  └──────────────────┘   │
│        │
│        ▼
│  ┌──────────────────┐
│  │ Anomaly Detector │
│  │ • IsolationForest│
│  │ • ML Scoring     │
│  └──────────────────┘
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

## Log Entry Life Cycle

```
┌─────────────────┐
│  ECU Event      │
│  • Fault        │
│  • Error        │
│  • Deployment   │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  Create Log Entry JSON              │
│ {                                   │
│   "timestamp": "2026-02-12T...",    │
│   "ecu_id": "ECU_001",              │
│   "event_type": "FAULT",            │
│   "message": "Brake pressure low"   │
│ }                                   │
└────────┬────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  Evolve Key (Forward Security)      │
│                                     │
│  K_old ──► SHA256(K_old) ──► K_new │
│           (K_old deleted)           │
└────────┬────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  Generate Random Nonce (12 bytes)   │
│                                     │
│  nonce = random()                   │
└────────┬────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  ChaCha20-Poly1305 Encryption        │
│                                     │
│  Ciphertext = ChaCha20Poly1305(     │
│               K_new, nonce, data)   │
└────────┬────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│  Compute Merkle Leaf (SHA-256)      │
│                                     │
│  Leaf = SHA256(                     │
│    Ciphertext + nonce + metadata    │
│  )                                  │
└────────┬────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  Store Log Entry                     │
│ {                                    │
│   "entry_number": 1,                 │
│   "timestamp": "...",                │
│   "ecu_id": "ECU_001",               │
│   "encrypted_data": "base64...",     │
│   "nonce_or_iv": "base64...",        │
│   "crypto_suite": "CHACHA20...",     │
│   "merkle_leaf": "sha256...",        │
│   "merkle_root": "sha256...",        │
│   "ecu_chain_hash": "sha256...",     │
│   "key_generation": 1                │
│ }                                    │
└──────────────────────────────────────┘
```

## Verification Process

```
┌─────────────────────────────────┐
│  Get All Stored Log Entries     │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│  For Each Entry:                │
│  1. Check entry number sequence │
│  2. Recompute Merkle leaf       │
│  3. Collect leaf hashes         │
│  4. Rebuild Merkle root         │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│  Anomaly Detection              │
│                                 │
│  ✓ No issues → VERIFIED         │
│  ✗ Leaf mismatch → MODIFIED     │
│  ✗ Root mismatch → DELETED      │
│  ✗ Nums wrong → REORDERED       │
│  ✗ Truncated → TRUNCATION       │
└────────┬────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│  Classification & Report         │
│ {                                │
│   "status": "COMPROMISED",       │
│   "tamper_type": "MODIFIED",     │
│   "details": [                   │
│     {                            │
│       "entry": 2,                │
│       "issue": "Merkle mismatch",│
│       "computed": "...",         │
│       "stored": "..."            │
│     }                            │
│   ]                              │
│ }                                │
└──────────────────────────────────┘
```

## Attack Simulation & Detection

### Attack 1: Entry Modification

```
Original Entry 2                Tampered Entry 2
┌──────────────┐              ┌──────────────┐
│ Data: "OK"   │              │ Data: "OK" ← │ (bit flipped)
├──────────────┤              ├──────────────┤
│ L2: abc123   │              │ L2: xyz999   │ (different!)
└──────────────┘              └──────────────┘

Detection:
Verify → Recompute leaf from data
Expected: abc123
Found: xyz999
Result: ✗ LEAF MISMATCH - Entry Modified at #2
```

### Attack 2: Entry Deletion

```
Original Leaves          Tampered Leaves (Entry 3 deleted)
Entry 1 ── L1           Entry 1 ── L1
Entry 2 ── L2           Entry 2 ── L2
Entry 3 ── L3           [Entry 3 deleted]
Entry 4 ── L4           Entry 4 ── L4

Detection:
Recomputed root differs from stored root
Result: ✗ ROOT MISMATCH - Entry Deleted
```

### Attack 3: Entry Reordering

```
Original               Tampered (swap 1&3)
Entry 1 (L1)           Entry 3 (L3)
Entry 2 (L2)           Entry 1 (L1)
Entry 3 (L3)           Entry 2 (L2)

Detection:
Entry 3 is at position 1 (expected Entry 1)
H1 references 'INITIAL' (expected H3)
Result: ✗ ENTRY MISMATCH - Reordering Detected
```

### Attack 4: Log Truncation

```
Original (5 entries)    Tampered (keep 3, delete 2-4)
Entry 1                 Entry 1
Entry 2                 Entry 2
Entry 3        ──────► Entry 3
Entry 4   [DELETED]
Entry 5   [DELETED]

Detection:
Expected 5 entries, found 3
Entry numbers jump (1, 2, 3)
Missing Entry 4, 5
Result: ✗ TRUNCATION DETECTED - Recent events hidden
```

## Data Structures

### Log Entry (Encrypted Form)
```json
{
  "entry_number": 1,
  "timestamp": "2026-02-12T15:30:45.123456",
  "ecu_id": "ECU_001",
  "event_type": "FAULT",
  "encrypted_data": "rB8FN2x9qL4mK...base64...",
  "nonce_or_iv": "aXZ2YWx1ZWJhc2U2NC==",
  "crypto_suite": "CHACHA20-POLY1305",
  "merkle_leaf": "a1b2c3d4e5f6...(SHA256 in hex)",
  "merkle_root": "f1e2d3c4b5a6...(SHA256 in hex)",
  "ecu_chain_hash": "c0ffee...",
  "key_generation": 1
}
```

### Verification Report
```json
{
  "status": "VERIFIED|COMPROMISED",
  "tamper_detected": true/false,
  "tamper_type": "NO_TAMPERING|ENTRY_MODIFIED|...",
  "total_entries": 5,
  "compromised_entries": 1,
  "message": "VERIFIED",
  "details": [
    {
      "entry": 2,
      "issue": "Merkle leaf mismatch - entry content modified",
      "computed_hash": "abc123...",
      "stored_hash": "xyz999..."
    }
  ]
}
```

## Cryptographic Operations

### Key Evolution
```
Round 1:
  K1 = master_key
  K1_next = SHA256(K1)
  Delete K1
  K1 = K1_next

Round 2:
  K2 = SHA256(K1) = SHA256(K1_next from Round 1)
  K2_next = SHA256(K2)
  Delete K2
  K1 = K2_next

Attacker at Round 3:
  Has: K3_next (current key)
  Can derive: K3_next_next (future keys)
  Cannot derive: K3, K2, K1 (past keys)
  Result: Past logs remain secure
```

### Encryption Formula
```
M = plaintext message (JSON)
K = current key (32 bytes)
N = random nonce (12 bytes)

1. C = ChaCha20Poly1305_Encrypt(K, N, M)
2. Store (C, N)
```

### Merkle Leaf Formula
```
Leaf_i = SHA256(C_i || N_i || metadata_i)
```

## Security Properties

### Confidentiality
- All log data encrypted with ChaCha20-Poly1305
- Nonce is unique per entry
- Brute force attacks: 2^256 attempts

### Integrity
- Merkle integrity detects any modification
- Bit flip in ciphertext invalidates leaf
- Hash collision probability: 1/2^256

### Authenticity
- Merkle tree proves sequence of events
- Previous entries cannot be replayed

### Forward Security
- Key deletion ensures past protection
- New key cannot derive old keys (one-way hash)
- Compromised current key ≠ Compromised past

### Non-Repudiation
- Merkle root timestamp records order
- Cryptographic proof of entry creation

---

**This architecture provides strong security guarantees for automotive logging.**
