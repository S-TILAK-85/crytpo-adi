# 🔐 Secure Automotive Log System

A complete implementation of a forward-secure logging system for automotive ECUs (Electronic Control Units) with cryptographic integrity verification and tamper detection.

## Project Overview

This project implements a **Secure Forward-Integrity Automotive Log System** with Merkle-based integrity proofs, selective disclosure, software-only TEE simulation, cross-ECU correlation, and ML-based anomaly detection. It consists of:

1. **Cryptographic Engine** - ChaCha20-Poly1305 encryption, Merkle integrity, and key evolution
2. **Tamper Detector** - Merkle verification and tamper classification
3. **Flask REST API** - Backend server for log management
4. **React Dashboard** - Beautiful interactive web UI for testing and visualization

## Key Features

### 🛡️ Security Mechanisms

- **ChaCha20-Poly1305 (AEAD)** - Ensures confidentiality and integrity of log data
- **Merkle Tree Integrity** - Enables per-entry proofs with O(log n) verification
- **Selective Disclosure** - Role-based entry verification without full log exposure
- **Software TEE Adapter** - Simulated enclave boundary for key derivation
- **Cross-ECU Correlation** - Snapshot roots linking multiple ECU chains
- **ML Anomaly Detection** - Isolation Forest analysis of log sequences
- **Forward Security** - Key evolution protects past logs from future key compromise
- **Tamper Classification** - Identifies specific type of attack detected

### 🎯 Tamper Detection Types

1. **Entry Modification** - Detect when log content is altered
2. **Entry Deletion** - Detect missing entries in the chain
3. **Entry Reordering** - Detect when entries are rearranged
4. **Log Truncation** - Detect partial removal of logs
5. **File Replacement** - Detect complete log substitution

### 📊 Dashboard Features

- **Log Manager** - Add, view, and manage log entries
- **Verification Panel** - Verify integrity and selective disclosure proofs
- **Anomaly Scanner** - Run ML-based anomaly detection
- **Attack Simulator** - Demonstrate tampering attacks and detection
- **System Status** - Monitor cryptographic parameters and statistics
- **Export Functionality** - Download logs as JSON

## Project Structure

```
Cryptography_project/
├── backend/
│   ├── app.py                 # Flask REST API server
│   ├── crypto_engine.py       # Cryptographic implementation
│   ├── tamper_detector.py     # Tamper detection & classification
│   └── requirements.txt       # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── styles/            # CSS stylesheets
│   │   ├── App.js             # Main app component
│   │   ├── index.js           # React entry point
│   │   └── index.css          # Global styles
│   ├── public/
│   │   └── index.html         # HTML template
│   └── package.json           # Node.js dependencies
├── README.md                  # This file
├── RUNNING.md                 # How to run and test the system
└── Cryptography_project.pdf   # Original project specification
```

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    React Dashboard                          │
│  (Log Manager, Verification, Attack Simulation, Status)    │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP/JSON
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                   Flask REST API                            │
│  (http://localhost:5000)                                    │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        ▼                ▼                ▼
   ┌─────────┐    ┌─────────────┐  ┌──────────────┐
   │Crypto   │    │Tamper       │  │Log Storage   │
   │Engine   │    │Detector     │  │(In-Memory)   │
   └─────────┘    └─────────────┘  └──────────────┘
```

## Installation & Setup

### Prerequisites

- Python 3.8+
- Node.js 14+ and npm
- Git

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create a virtual environment**
   ```bash
   python -m venv venv
   venv\Scripts\activate  # On Windows
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the Flask server**
   ```bash
   python app.py
   ```
   The server will start at `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory** (in a new terminal)
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```
   The dashboard will open at `http://localhost:3000`

## Usage Guide

### 1. Dashboard Tab
- View system overview with statistics
- Learn about the architecture
- Understand key features
- Click "Populate Demo Data" to add sample log entries

### 2. Log Manager Tab
- **Add Log Entry**: Create new automotive logs with:
  - ECU ID (Electronic Control Unit identifier)
  - Event Type (FAULT, ERROR, DEPLOY, DTC, CRASH)
  - Event Message (description of the event)
- **View Logs**: See all encrypted entries with metadata
- **Expand Details**: View encrypted data, nonce, and Merkle root

### 3. Verification Tab
- Click "Verify All Logs" to check Merkle integrity
- Use "Verify Entry (Selective)" to validate per-entry proofs
- View Merkle proof steps and tamper classification
- Run "Anomaly Scan" to detect suspicious sequences

### 4. Attack Simulation Tab
- **Select Attack Type**:
  - Entry Modification
  - Entry Deletion
  - Entry Reordering
  - Log Truncation
- **Configure Parameters**: Specify which entries to target
- **Simulate Attack**: See how tampering is detected
- **Learn**: Understand why each attack is caught

### 5. System Status Tab
- Monitor system parameters
- View statistics on log entries and correlation snapshots
- See event type breakdown
- Check ECU distribution
- Export all logs as JSON

## Cryptographic Mechanisms

### Key Evolution (Forward Security)

```
Master Key (K0)
    │
    └─► K1 = SHA256(K0)  ───┐
                             ├─► K2 = SHA256(K1)  ───┐
                             │   (K1 deleted)          │
                             │                         ├─► K3 = SHA256(K2)
                             │                         │   (K2 deleted)
                             └─────────────────────────┘
```

**Benefit**: If attacker compromises K3, they cannot derive K2 or K1. Past logs encrypted with K1, K2 remain secure.

### Merkle Integrity

```
Leaf hashes are computed over encrypted payloads and metadata, then assembled
into a Merkle tree. The root is stored and used to verify individual entries
with O(log n) proofs.
```

**Benefit**: Modifying any entry invalidates the Merkle root. Impossible to forge valid proofs without original keys.

### Encryption

```
Plaintext Log Data (JSON)
   │
   ├─► Generate Random Nonce (12 bytes)
   │
   ├─► ChaCha20-Poly1305 Encrypt(key, plaintext, nonce)
   │
   └─► Encrypted Blob + Nonce (stored securely)
```

**Benefit**: Log contents remain confidential. Only authorized parties with the key can read data.

## API Endpoints

### System Management
- `POST /api/system/init` - Initialize cryptographic system
- `GET /api/system/status` - Get current system status

### Log Operations
- `POST /api/logs/add` - Add a new log entry
- `GET /api/logs/all` - Retrieve all log entries
- `GET /api/logs/export` - Export logs as JSON

### Verification
- `POST /api/verify/logs` - Verify Merkle integrity
- `POST /api/verify/entry` - Verify a single entry with Merkle proof
- `POST /api/anomaly/scan` - Run anomaly detection
- `GET /api/tee/status` - Get software TEE adapter status
- `GET /api/cross-ecu/status` - Get cross-ECU correlation summary

### Attack Simulation
- `POST /api/attack/modify` - Simulate entry modification
- `POST /api/attack/delete` - Simulate entry deletion
- `POST /api/attack/reorder` - Simulate entry reordering
- `POST /api/attack/truncate` - Simulate log truncation

### Demo
- `POST /api/demo/populate` - Populate with sample data
- `GET /api/health` - Health check

## Example Workflow

1. **Initialize System**
   - Click "Populate Demo Data" on Dashboard
   - System creates 5 sample automotive log entries

2. **Verify Clean Logs**
   - Go to Verification tab
   - Click "Verify All Logs"
   - Result: "VERIFIED" with Merkle integrity

3. **Simulate Entry Modification**
   - Go to Attack Simulation tab
   - Select "Entry Modification"
   - Set "Entry Number to Modify" to 2
   - Click "Simulate Attack"
   - Result: Detection of Merkle leaf mismatch at Entry 2

4. **Verify Tampered Logs**
   - Modified logs are shown in results
   - Verification fails immediately
   - System identifies exact entry that was modified

## Security Considerations

### Strengths
✓ Cryptographically sound design (ChaCha20-Poly1305 + SHA-256 Merkle leaves)
✓ Forward security prevents past compromise
✓ Merkle proofs make tampering evident
✓ Selective disclosure allows role-based verification
✓ Anomaly detection adds a semantic safety layer
✓ Multiple attack detection mechanisms
✓ Forensic classification of attacks

### Limitations
⚠️ In-memory storage (data lost on restart)
⚠️ No encryption at rest (for demo purposes)
⚠️ Single-threaded server (not production-ready)
⚠️ No authentication/authorization
⚠️ No audit logging of operations

### Production Recommendations
- Implement persistent storage (database)
- Add database encryption
- Implement user authentication
- Add operation audit logs
- Use TLS/HTTPS
- Add rate limiting
- Implement proper key management (HSM or hardware TEE)
- Add redundancy and backup systems

## Testing and Benchmarks

### Backend Tests
```bash
python -m pytest backend/tests
```

### Backend Benchmark
```bash
python backend/benchmarks/perf_benchmark.py
```

### Frontend Tests and Build
```bash
npm test -- --watchAll=false
npm run build
```

See [RUNNING.md](RUNNING.md) for full run and test instructions.

## Testing the System

### Test Case 1: Entry Modification Detection
```
Steps:
1. Populate demo data
2. Go to Attack Simulation
3. Select "Entry Modification", target entry 2
4. Simulate attack
5. See: Merkle leaf mismatch detected at Entry 2
```

### Test Case 2: Entry Deletion Detection
```
Steps:
1. Populate demo data
2. Go to Attack Simulation
3. Select "Entry Deletion", target entry 3
4. Simulate attack
5. See: Merkle root mismatch detected
```

### Test Case 3: Entry Reordering Detection
```
Steps:
1. Populate demo data
2. Go to Attack Simulation
3. Select "Entry Reordering", swap entries 1 and 3
4. Simulate attack
5. See: Entry number mismatch and Merkle root mismatch
```

### Test Case 4: Log Truncation Detection
```
Steps:
1. Populate demo data (5 entries)
2. Go to Attack Simulation
3. Select "Log Truncation", keep 3 entries
4. Simulate attack
5. See: Missing entries detected via entry numbering
```

## Understanding the Code

### crypto_engine.py
- `CryptoEngine` class: Manages encryption, key evolution, hash computation
- Key methods:
  - `add_log_entry()` - Create encrypted + hashed log
  - `evolve_key()` - Derive next key for forward security
   - `encrypt_log()` - ChaCha20-Poly1305 encryption
  - `decrypt_log()` - Decryption with key
   - `compute_leaf_hash()` - SHA-256 Merkle leaf

### tamper_detector.py
- `TamperDetector` class: Detects and classifies tampering
- Key methods:
   - `verify_logs()` - Check Merkle root integrity
   - `_recompute_leaf_hash()` - Verify Merkle leaf correctness
  - `simulate_*()` - Create tampered log versions for testing

### app.py
- Flask REST API server
- Routes for all cryptographic operations
- CORS enabled for frontend communication

### Frontend Components
- `Dashboard.js` - Overview and quick start
- `LogManager.js` - Add and view logs
- `VerificationPanel.js` - Verify integrity
- `AttackSimulation.js` - Simulate attacks
- `SystemStatus.js` - Monitor system

## Troubleshooting

### Backend won't start
```bash
# Ensure Python dependencies are installed
pip install -r requirements.txt

# Check if port 5000 is in use
# If so, modify app.py: app.run(port=5001)
```

### Frontend won't connect to backend
```bash
# Ensure backend is running on http://localhost:5000
# Check browser console for CORS errors
# Make sure Flask-CORS is installed: pip install Flask-CORS
```

### ImportError for cryptography module
```bash
# Install required C++ build tools (Windows)
pip install --upgrade pip
pip install cryptography
```

### React component errors
```bash
# Clear node_modules and reinstall
rm -r node_modules package-lock.json
npm install
```

## Learning Outcomes

By working with this system, you'll understand:

1. **Cryptographic Principles**
   - Encryption (ChaCha20-Poly1305)
   - Hashing (SHA-256 Merkle leaves)
   - Key derivation

2. **Forward Security**
   - Key evolution
   - Time-based protection

3. **Tamper Detection**
   - Merkle integrity
   - Integrity verification
   - Attack classification

4. **Full-Stack Development**
   - Python backend
   - React frontend
   - REST API design
   - Web UI/UX

5. **Automotive Security**
   - ECU logging
   - Event classification
   - Forensic analysis

## References

- [RFC 8439: ChaCha20-Poly1305](https://www.rfc-editor.org/rfc/rfc8439)
- [SHA-256 Cryptographic Hash](https://csrc.nist.gov/publications/detail/fips/180-4/final)
- [Forward-Secure Logging](https://en.wikipedia.org/wiki/Forward_secrecy)
- [Automotive Security](https://en.wikipedia.org/wiki/Automotive_cybersecurity)

## Author

**Aditya Ithamraju**

## License

This project is provided for educational purposes.

---

**Created**: February 12, 2026
**Status**: Complete Implementation with Dashboard
