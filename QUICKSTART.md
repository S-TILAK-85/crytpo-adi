# 🚀 Quick Start Guide

Get the Secure Automotive Log System running in 5 minutes!

## Step 1: Start Backend Server (Terminal 1)

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

✓ You should see: **Running on http://127.0.0.1:5000**

## Step 2: Start Frontend Server (Terminal 2)

```bash
cd frontend
npm install
npm start
```

✓ Dashboard opens automatically at **http://localhost:3000**

## Step 3: Populate Demo Data

1. Click **Dashboard** tab
2. Click **▶️ Populate Demo Data** button
3. Wait for success message

## Step 4: Verify Logs

1. Click **Verification** tab
2. Click **Verify All Logs** button
3. See: "VERIFIED" with Merkle root integrity

## Step 4b: Selective Disclosure

1. Choose a role (insurer, oem, regulator)
2. Set an entry number
3. Click **Verify Entry (Selective)**
4. Review Merkle proof steps

## Step 4c: Anomaly Scan

1. Click **Run Anomaly Scan**
2. Review anomalous entries (if any)

## Step 5: Simulate Attack

1. Click **⚔️ Attack Simulation** tab
2. Select **✏️ Entry Modification**
3. Set Entry Number to 2
4. Click **▶️ Simulate Attack**
5. See tampering detected! ✗

## 🎯 Key Features to Try

- **📝 Log Manager**: Add custom log entries
- **✓ Verification**: Check integrity of logs
- **⚔️ Attack Simulator**: Test 4 types of attacks
- **⚙️ System Status**: View statistics & export logs
- **📊 Dashboard**: Learn about the system

## 📚 Understanding the Flow

```
1. Create Log Entry
   ↓
2. Generate Random Nonce
   ↓
3. Encrypt with ChaCha20-Poly1305
   ↓
4. Compute Merkle Leaf (SHA-256)
   ↓
5. Update Merkle Root
   ↓
6. Store Encrypted Entry
```

## 🔒 Security Highlights

- **Encryption**: ChaCha20-Poly1305 (unreadable without key)
- **Integrity**: Merkle Tree (tampering is obvious)
- **Selective Disclosure**: Role-based per-entry verification
- **Forward Security**: Key evolution (past is protected)
- **Detection**: Tamper classification + anomaly scan

## 💡 Try These Tests

### Test 1: Clean Verification
✓ Verify logs - should show: No Tampering Detected

### Test 2: Detect Modification
⚔️ Simulate Entry Modification - should show: Merkle leaf mismatch

### Test 3: Detect Deletion
⚔️ Simulate Entry Deletion - should show: Merkle root mismatch

### Test 4: Detect Reordering
⚔️ Simulate Entry Reordering - should show: Entry Mismatch

### Test 5: Detect Truncation
⚔️ Simulate Log Truncation - should show: Missing Entries

## 🛠️ Troubleshooting

**Backend won't start?**
```bash
# Clear port 5000
# Try different port: edit app.py, change port=5000 to port=5001
```

**Frontend won't connect?**
- Check backend is running on http://localhost:5000
- Refresh browser (F5)
- Check browser console for errors

**Module not found?**
```bash
# Backend: pip install cryptography flask flask-cors
# Frontend: npm install
```

## 📊 Dashboard Sections

| Tab | Purpose |
|-----|---------|
| 📊 Dashboard | Overview & demo data |
| 📝 Log Manager | Add & view logs |
| ✓ Verification | Check integrity |
| ⚔️ Attack Sim | Test attacks |
| ⚙️ Status | View stats |

## 🎓 What You'll Learn

- ChaCha20-Poly1305 encryption in practice
- SHA-256 Merkle integrity
- Forward security concepts
- Tamper detection techniques
- REST API design
- React dashboard development

## 📱 API Endpoints Used

```
POST   /api/system/init          Initialize
GET    /api/system/status        Check status
POST   /api/logs/add             Add log
GET    /api/logs/all             Get logs
POST   /api/verify/logs          Verify
POST   /api/verify/entry         Verify single entry
POST   /api/anomaly/scan         Run anomaly scan
GET    /api/tee/status           TEE status
GET    /api/cross-ecu/status     Cross-ECU correlation
POST   /api/attack/modify        Test modification
POST   /api/attack/delete        Test deletion
POST   /api/attack/reorder       Test reordering
POST   /api/attack/truncate      Test truncation
POST   /api/demo/populate        Add sample data
```

## 🎬 Demo Video Flow

1. Start both servers
2. Populate demo data
3. Verify (shows success)
4. Simulate entry modification
5. Verify again (shows tampering)
6. Show statistics and export

## 🎯 Performance

- **Encryption**: <10ms per entry
- **Hashing**: <1ms per entry
- **Verification**: <50ms for 100 entries
- **API Response**: <100ms average

## 🔐 Security Notes

✓ Uses ChaCha20-Poly1305 (AEAD)
✓ Uses SHA-256 (Merkle leaves)
✓ Keys deleted after use (Forward secure)
✓ Merkle integrity (Tamper evident)

⚠️ Demo uses in-memory storage (resets on restart)
⚠️ No persistent encryption (for learning purposes)
⚠️ No authentication (add for production)

## 📞 Need Help?

Check the full README.md for:
- Detailed installation
- API documentation
- Security considerations
- Advanced configuration
- Troubleshooting guide

---

**Enjoy learning cryptography!** 🔐✨
