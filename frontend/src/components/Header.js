import React from 'react';
import '../styles/Header.css';

// SVG Icons as components
const ShieldIcon = () => (
  <svg className="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

const LockIcon = () => (
  <svg className="badge-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

const KeyIcon = () => (
  <svg className="badge-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
  </svg>
);

const ShieldCheckIcon = () => (
  <svg className="badge-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    <path d="M9 12l2 2 4-4"/>
  </svg>
);

function Header() {
  return (
    <header className="header">
      <div className="header-content">
        <div className="header-title">
          <div className="title-row">
            <ShieldIcon />
            <h1>Secure Automotive Log System</h1>
          </div>
          <p>Forward-Secure Logging with Cryptographic Integrity Verification</p>
        </div>
        <div className="header-badges">
          <span className="badge badge-aes">
            <LockIcon />
            <span>ChaCha20-Poly1305</span>
          </span>
          <span className="badge badge-sha">
            <KeyIcon />
            <span>Merkle SHA-256</span>
          </span>
          <span className="badge badge-forward">
            <ShieldCheckIcon />
            <span>Forward Secure</span>
          </span>
        </div>
      </div>
    </header>
  );
}

export default Header;
