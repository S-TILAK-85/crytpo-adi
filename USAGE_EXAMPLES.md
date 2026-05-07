# Usage Examples & Scenarios

## Scenario 1: Normal Operation - Creating Logs

### Objective
Demonstrate the normal workflow of creating secure log entries.

### Steps

**1. Start the System**
```
Backend: python app.py (listening on :5000)
Frontend: npm start (opens at localhost:3000)
```

**2. Navigate to Dashboard**
- See system overview
- Click "Populate Demo Data"
- System creates 5 sample entries:
  - Brake fault (ECU_001)
  - Engine error (ECU_002)
  - Airbag deploy (ECU_003)
  - Diagnostic code (ECU_001)
  - Crash event (ECU_004)

**3. View in Log Manager**
- Total logs: 5
- Each with encrypted data
- Merkle root visible

### What Happens Behind the Scenes

```
Entry 1:
  Data: "Brake system pressure too low"
  → JSON encode
   → ChaCha20-Poly1305 encrypt with K1
   → Generate nonce1
   → Leaf1 = SHA256(ENC1 + nonce1 + metadata)
   → Store (ENC1, nonce1, Leaf1)
  → Evolve key: K2 = SHA256(K1), delete K1

Entry 2:
  Data: "Engine control failure detected"
  → JSON encode
   → ChaCha20-Poly1305 encrypt with K2
   → Generate nonce2
   → Leaf2 = SHA256(ENC2 + nonce2 + metadata)
   → Store (ENC2, nonce2, Leaf2)
  → Evolve key: K3 = SHA256(K2), delete K2

[... continues for entries 3, 4, 5 ...]
```

### Result
✅ 5 encrypted, hashed, and Merkle-indexed log entries
✅ Forward secure (each key evolved, then deleted)
✅ All data confidential and tamper-evident

---

## Scenario 2: Verification - Confirming Integrity

### Objective
Verify that all logs are authentic and unmodified.

### Steps

**1. Go to Verification Tab**

**2. Click "Verify All Logs"**
   - System recomputes all leaves
   - Checks Merkle root integrity
   - Validates entry numbers

**3. View Results**
```
Status: VERIFIED ✓
Tamper Detected: No
Tamper Type: NO_TAMPERING
Total Entries: 5
Compromised Entries: 0
Message: ✓ Log Verified Successfully - No Tampering Detected
```

### What Happens Behind the Scenes

```
For each entry i:
  1. Check: entry_number == i
     ✓ Pass
  
  2. Compute: leaf = SHA256(
               entry.encrypted_data +
               entry.nonce_or_iv +
               metadata
             )
     ✓ Pass

  3. Rebuild Merkle root from leaves
  4. Check: recomputed_root == stored_root
     ✓ Pass
  
   5. Next entry...

Final result: All checks passed → VERIFIED
```

### Result
✅ All 5 entries verified
✅ No tampering detected
✅ Merkle root intact
✅ Complete authenticity confirmed

---

## Scenario 3: Attack - Entry Modification

### Objective
Demonstrate how entry modification is detected.

### Steps

**1. Go to Attack Simulation Tab**

**2. Select "Entry Modification"**

**3. Configure**
   - Entry Number: 2
   
**4. Click "Simulate Attack"**
   - System modifies Entry 2
   - Flips a bit in encrypted data
   - Recalculates verification

**5. View Results**
```
Status: COMPROMISED ✗
Attack Type: ENTRY_MODIFICATION
Target Entry: 2
Verification Result: COMPROMISED
Tamper Classification: ENTRY_MODIFIED
Message: ✗ Tampering Detected - 1 entry(ies) modified

Details:
- Entry 2: Merkle leaf mismatch - entry content modified
  Computed: a1b2c3d4e5f6...
  Stored: xyz9876543...
```

### What Happens Behind the Scenes

```
Original Entry 2:
   encrypted_data = "rB8FN2x9qL4mK..."
   merkle_leaf = "a1b2c3d4e5f6..."

Attack simulation:
  tampered_data = "rB8FN2x9qL4m" + (K ^ 0xFF) + "..."
  (One bit flipped in middle)

Verification:
   computed_leaf = SHA256(tampered_data + nonce + metadata)
   computed_leaf = "xyz9876543..."
  
   Check: computed_leaf == stored_leaf
   "xyz98..." ≠ "a1b2c3..."
  
  Result: MISMATCH → TAMPERING DETECTED!

Why it works:
   - Even one bit change in encrypted data
   - Changes entire SHA256 output (avalanche effect)
   - Leaf doesn't match stored value
   - Attack is immediately obvious
```

### Result
✗ Tampering immediately detected
✗ Exact entry identified (Entry 2)
✗ Attack classified (ENTRY_MODIFIED)
✓ Demonstrates security working correctly

---

## Scenario 4: Attack - Entry Deletion

### Objective
Demonstrate how missing entries are detected.

### Steps

**1. Go to Attack Simulation Tab**

**2. Select "Entry Deletion"**

**3. Configure**
   - Entry Number: 3
   
**4. Click "Simulate Attack"**
   - System removes Entry 3
   - Renumbers remaining entries
   - Attempts verification

**5. View Results**
```
Status: COMPROMISED ✗
Attack Type: ENTRY_DELETION
Target Entry: 3
Verification Result: COMPROMISED
Tamper Classification: ENTRY_DELETED
Message: ✗ Tampering Detected - 1 entry(ies) deleted

Details:
- Entry 4 (now at position 3):
   Issue: Merkle root mismatch - missing entry detected
   Expected root: (root with Entry 3)
   Found root: (root without Entry 3)
```

### What Happens Behind the Scenes

```
Original Merkle Tree:
Entry 1 ── Leaf1
Entry 2 ── Leaf2
Entry 3 ── Leaf3
Entry 4 ── Leaf4

Attack (delete Entry 3):
Entry 1 ── Leaf1
Entry 2 ── Leaf2
[Entry 3 deleted]
Entry 4 ── Leaf4
  
Verification error:
When checking integrity:
   stored_root = root_with_entry_3
   recomputed_root = root_without_entry_3
   stored_root ≠ recomputed_root

   Result: ROOT MISMATCH → ENTRY DELETED!

Why it works:
   - Deleting an entry changes the leaf set
   - Merkle root changes immediately
   - Root mismatch proves tampering
```

### Result
✗ Deletion immediately detected
✗ Chain break identified
✗ Attack classified (ENTRY_DELETED)
✓ Forensic trail preserved

---

## Scenario 5: Attack - Entry Reordering

### Objective
Demonstrate detection of reordered entries.

### Steps

**1. Go to Attack Simulation Tab**

**2. Select "Entry Reordering"**

**3. Configure**
   - Swap Entry 1 and Entry 3
   
**4. Click "Simulate Attack"**
   - System swaps positions
   - Entry numbers now wrong
   - Attempts verification

**5. View Results**
```
Status: COMPROMISED ✗
Attack Type: ENTRY_REORDERING
Swapped Entries: [1, 3]
Verification Result: COMPROMISED
Tamper Classification: ENTRY_REORDERED
Message: ✗ Tampering Detected - Entries reordered

Details:
- Entry 3 (at position 1):
  Issue: Entry number mismatch
  Expected: 1
  Found: 3
- Entry 1 (at position 3):
   Issue: Merkle root mismatch
   Expected root: (root for correct order)
   Found root: (root for reordered leaves)
```

### What Happens Behind the Scenes

```
Original Order:
Position 1: Entry 1 (leaf1)
Position 2: Entry 2 (leaf2)
Position 3: Entry 3 (leaf3)
Position 4: Entry 4 (leaf4)
Position 5: Entry 5 (leaf5)

Attack (swap 1 and 3):
Position 1: Entry 3 (leaf3) ← should be Entry 1!
Position 2: Entry 2 (leaf2)
Position 3: Entry 1 (leaf1) ← wrong position!
Position 4: Entry 4 (leaf4)
Position 5: Entry 5 (leaf5)

Verification detects:
1. Entry 3 at position 1
   Expected: Entry 1
   Found: Entry 3
   Result: ENTRY_NUMBER_MISMATCH

2. Entry 3 has prev=Hash2
   But position 1 should have prev=INITIAL
   Result: HASH_CHAIN_BROKEN

3. Entry 1 at position 3
   Expected: Entry 3
   Found: Entry 1
   Result: REORDERING_DETECTED
```

### Result
✗ Reordering immediately detected
✗ Both entry numbering and hashing fail
✗ Attack classified (ENTRY_REORDERED)
✓ Multiple detection layers effective

---

## Scenario 6: Attack - Log Truncation

### Objective
Demonstrate detection of truncated logs.

### Steps

**1. Go to Attack Simulation Tab**

**2. Select "Log Truncation"**

**3. Configure**
   - Keep Count: 2 (out of 5)
   
**4. Click "Simulate Attack"**
   - System removes entries 3, 4, 5
   - Keeps only first 2
   - Attempts verification

**5. View Results**
```
Status: COMPROMISED ✗
Attack Type: TRUNCATION
Kept Entries: 2 (out of 5)
Verification Result: COMPROMISED
Tamper Classification: PARTIAL_TRUNCATION
Message: ✗ Tampering Detected - Log partially truncated

Details:
- Entry count mismatch (expected 5, found 2)
- Missing Entry 3
- Missing Entry 4
- Missing Entry 5
```

### What Happens Behind the Scenes

```
Original Logs:
[Entry 1] [Entry 2] [Entry 3] [Entry 4] [Entry 5]

Attack (keep 2):
[Entry 1] [Entry 2] [DELETED] [DELETED] [DELETED]
                    ↑
                Truncation point

Verification logic:
- Expected sequence: 1, 2, 3, 4, 5
- Found sequence: 1, 2
- Detect: Entries 3, 4, 5 missing
- Infer: Log was truncated
- Result: PARTIAL_TRUNCATION detected

Why it's detected:
- Entry numbers jump (1, 2, then stop)
- Merkle root no longer matches
- Missing entries obvious
- Recent events hidden
```

### Result
✗ Truncation immediately detected
✗ Missing entries identified
✗ Attack classified (PARTIAL_TRUNCATION)
✓ Preserves evidence of tampering

---

## Scenario 7: Adding Custom Logs

### Objective
Create custom log entries with specific events.

### Steps

**1. Go to Log Manager Tab**

**2. Fill in Log Form**
   - ECU ID: ECU_002
   - Event Type: ERROR
   - Message: "Transmission control module failed"

**3. Click "Add Log Entry"**
   - System creates new log
   - Encrypts with current key
   - Updates Merkle root
   - Updates statistics

**4. View New Entry**
   - Appears in log list
   - Can expand to see details
   - Shows encrypted data and nonce

### Behind the Scenes
```
Input:
{
  "ecu_id": "ECU_002",
  "event_type": "ERROR",
  "message": "Transmission control module failed"
}

Processing:
1. Generate unique nonce
2. Create JSON: {timestamp, ecu_id, event_type, message}
3. Encrypt with evolved key
4. Compute Merkle leaf and update root
5. Store entry structure
6. Evolve key for next entry

Output:
{
  "entry_number": 6,
  "timestamp": "2026-02-12T15:45:22.123456",
  "ecu_id": "ECU_002",
  "event_type": "ERROR",
  "encrypted_data": "rB8FN2x9qL4mK...",
   "nonce_or_iv": "aXZ2YWx1ZWJhc2U2NC==",
   "merkle_leaf": "a1b2c3d4e5f6...",
   "merkle_root": "f6e5d4c3b2a1...",
  "key_generation": 6
}
```

### Result
✅ New entry created and encrypted
✅ Merkle root updated
✅ Statistics updated
✅ Log can be verified immediately

---

## Scenario 8: Exporting Logs

### Objective
Export all logs as JSON for external analysis.

### Steps

**1. Go to System Status Tab**

**2. Click "📥 Export Logs"**
   - Browser download dialog appears
   - File: `automotive-logs-2026-02-12T15:45:22.123456.json`

**3. Save File**
   - JSON file saved locally
   - Contains all encrypted entries
   - Can be imported or analyzed

### JSON Export Format
```json
{
  "total_entries": 6,
   "merkle_root": "f6e5d4c3b2a1...",
  "key_generation": 6,
   "crypto_suite": "CHACHA20-POLY1305",
   "correlation_snapshots": [],
  "logs": [
    {
      "entry_number": 1,
      "timestamp": "2026-02-12T15:30:45.123456",
      "ecu_id": "ECU_001",
      "event_type": "FAULT",
      "encrypted_data": "rB8FN2x9qL4mK...",
      "nonce_or_iv": "aXZ2YWx1ZWJhc2U2NC==",
      "merkle_leaf": "a1b2c3d4e5f6...",
      "merkle_root": "f6e5d4c3b2a1...",
      "key_generation": 1
    },
    ... (more entries)
  ]
}
```

### Result
✅ All logs exported securely
✅ Data preserved in standard format
✅ Can be archived or transmitted
✅ Timestamp ensures traceability

---

## Scenario 9: System Monitoring

### Objective
Monitor system health and statistics.

### Steps

**1. Go to System Status Tab**

**2. View Status Cards**
   - System State: 🟢 Online
   - Total Entries: 6
   - Key Generations: 6

**3. View Statistics**
   - Event Type Breakdown
     - FAULT: 1
     - ERROR: 2
     - DEPLOY: 1
     - DTC: 1
     - CRASH: 1
   - ECU Distribution
     - ECU_001: 2 entries
     - ECU_002: 2 entries
     - ECU_003: 1 entry
     - ECU_004: 1 entry

**4. View Timeline**
   - Recent 5 entries
   - Event types shown
   - Timestamps visible

### Behind the Scenes
```python
Analysis performed:
- Count by event type
- Count by ECU ID
- Timeline extraction
- Statistics computation
- Real-time updates (3 second refresh)
```

### Result
✅ Real-time system monitoring
✅ Comprehensive statistics
✅ Visual representations
✅ System health verified

---

## Educational Takeaways

### What These Scenarios Demonstrate

1. **Cryptography in Action**
   - Real encryption/decryption
   - Merkle leaf computation and verification
   - Key derivation and evolution

2. **Security Engineering**
   - Layered defense mechanisms
   - Multiple detection methods
   - Forensic analysis capabilities

3. **Attack Detection**
   - How each attack leaves traces
   - Why certain defenses work
   - The importance of Merkle integrity

4. **System Design**
   - Full-stack architecture
   - API integration
   - UI/UX for security tools

5. **Best Practices**
   - Secure coding patterns
   - Professional structure
   - Comprehensive documentation

---

## Hands-On Learning Path

### Beginner Level
1. ✓ Populate demo data
2. ✓ Verify clean logs
3. ✓ Simulate one attack type
4. ✓ Understand detection

### Intermediate Level
1. ✓ Simulate all attack types
2. ✓ Add custom log entries
3. ✓ Export and analyze logs
4. ✓ Monitor system statistics

### Advanced Level
1. ✓ Analyze code structure
2. ✓ Understand crypto operations
3. ✓ Modify and test changes
4. ✓ Extend with features

---

**Happy exploring the Secure Automotive Log System!** 🔐

Remember: In cryptography, the devil is in the details. 
Every bit matters!
