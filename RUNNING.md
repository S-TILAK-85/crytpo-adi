# Running and Testing Guide

This guide covers how to run the backend and frontend, verify new features, and execute tests/benchmarks.

## Prerequisites

- Python 3.10+ (3.12 recommended)
- Node.js LTS (includes npm)

## Backend (Flask)

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Backend runs on http://localhost:5000

## Frontend (React)

```bash
cd frontend
npm install
npm start
```

Frontend runs on http://localhost:3000

## Start/Stop Scripts (Windows PowerShell)

Use these scripts from the repo root. They open new terminals for the backend and frontend.

```powershell
./start-backend.ps1
./start-frontend.ps1
./start-all.ps1
./stop-all.ps1
```

## Feature Verification Checklist

### Merkle Integrity + Selective Disclosure
- Populate demo data from Dashboard.
- Go to Verification tab.
- Click **Verify All Logs** and confirm status `VERIFIED`.
- Set Role (insurer/oem/regulator), Entry Number, then click **Verify Entry (Selective)**.
- Confirm the Merkle proof steps are shown and status is `VERIFIED`.

### Anomaly Detection
- Click **Run Anomaly Scan** in Verification tab.
- Review anomalies list (if any). Small datasets may return `CLEAN`.

### Cross-ECU Correlation
- Add logs from multiple ECU IDs.
- Check System Status for correlation snapshot count.

### Software TEE
- Check System Status for TEE Mode = `software`.

## Tests

### Backend Tests
```bash
python -m pytest backend/tests
```

### Frontend Tests
```bash
npm test -- --watchAll=false
```

### Frontend Production Build
```bash
npm run build
```

### Backend Benchmark
```bash
python backend/benchmarks/perf_benchmark.py
```

## API Reference (Updated)

### System
- `POST /api/system/init`
- `GET /api/system/status`
- `GET /api/tee/status`

### Logs
- `POST /api/logs/add`
- `GET /api/logs/all`
- `GET /api/logs/export`

### Verification
- `POST /api/verify/logs`
- `POST /api/verify/entry`
- `POST /api/anomaly/scan`

### Cross-ECU
- `GET /api/cross-ecu/status`

### Attacks + Demo
- `POST /api/attack/modify`
- `POST /api/attack/delete`
- `POST /api/attack/reorder`
- `POST /api/attack/truncate`
- `POST /api/demo/populate`

## Troubleshooting

### Backend missing packages
```bash
pip install -r requirements.txt
```

### Frontend `npm` not found
- Install Node.js LTS and reopen terminal.

### Port conflicts
- If port 5000/3000 is in use, update the server port in `backend/app.py` and the frontend fetch URLs.
