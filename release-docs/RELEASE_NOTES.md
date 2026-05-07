# Release Notes

## Overview
This release upgrades the Secure Automotive Log System with Merkle-based integrity, selective disclosure, lightweight cryptography, software-only TEE simulation, cross-ECU correlation, and ML anomaly detection.

## Highlights
- Merkle tree integrity proofs with per-entry verification.
- Role-based selective disclosure for insurers, OEMs, and regulators.
- ChaCha20-Poly1305 encryption with forward-secure key evolution.
- Software-only TEE adapter with attestation metadata.
- Cross-ECU correlation snapshots for multi-ECU consistency.
- Isolation Forest anomaly detection and UI surface for scans.

## Known Limitations
- TEE integration is simulated in software (no hardware enclave).
- Selective disclosure is proof-based but does not include zero-knowledge proofs.
