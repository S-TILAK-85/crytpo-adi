import React, { useState, useEffect } from 'react';
import '../styles/Dashboard.css';

// SVG Icons
const DatabaseIcon = () => (
  <svg className="stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="12" cy="5" rx="9" ry="3"/>
    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
  </svg>
);

const KeyIcon = () => (
  <svg className="stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
  </svg>
);

const HashIcon = () => (
  <svg className="stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="9" x2="20" y2="9"/>
    <line x1="4" y1="15" x2="20" y2="15"/>
    <line x1="10" y1="3" x2="8" y2="21"/>
    <line x1="16" y1="3" x2="14" y2="21"/>
  </svg>
);

const LockIcon = () => (
  <svg className="component-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

const ShieldIcon = () => (
  <svg className="component-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

const LinkIcon = () => (
  <svg className="component-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
  </svg>
);

const ShieldCheckIcon = () => (
  <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    <path d="M9 12l2 2 4-4"/>
  </svg>
);

const CheckCircleIcon = () => (
  <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
);

const RefreshIcon = () => (
  <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10"/>
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
  </svg>
);

const AlertIcon = () => (
  <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

const PlayIcon = () => (
  <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
);

const LoaderIcon = () => (
  <svg className="btn-icon spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="2" x2="12" y2="6"/>
    <line x1="12" y1="18" x2="12" y2="22"/>
    <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/>
    <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/>
    <line x1="2" y1="12" x2="6" y2="12"/>
    <line x1="18" y1="12" x2="22" y2="12"/>
    <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/>
    <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/>
  </svg>
);

const ChevronRightIcon = () => (
  <svg className="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);

function Dashboard({ onSystemUpdate, refreshToken }) {
  const [stats, setStats] = useState({
    totalLogs: 0,
    keyGeneration: 0,
    merkleRoot: null,
    cryptoSuite: 'CHACHA20-POLY1305',
    teeMode: 'software',
    correlationSnapshots: 0,
    tamperMode: false,
    attackCount: 0
  });
  const [demoLoading, setDemoLoading] = useState(false);
  const [noveltyLoading, setNoveltyLoading] = useState(false);
  const [noveltyData, setNoveltyData] = useState({ novelties: [], proofNote: '' });

  useEffect(() => {
    fetchStats();
    fetchNovelties();
  }, [refreshToken]);

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/system/status');
      const data = await response.json();
      setStats({
        totalLogs: data.active_logs ?? data.total_logs,
        keyGeneration: data.key_generation,
        merkleRoot: data.merkle_root,
        cryptoSuite: data.crypto_suite,
        teeMode: data.tee_status?.mode || 'software',
        correlationSnapshots: data.correlation_snapshots,
        tamperMode: data.tamper_mode,
        attackCount: data.attack_stack_count
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const populateDemo = async () => {
    setDemoLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/demo/populate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        await response.json();
        await fetchStats();
        onSystemUpdate?.();
      }
    } catch (error) {
      console.error('Failed to populate demo data:', error);
    } finally {
      setDemoLoading(false);
    }
  };

  const fetchNovelties = async () => {
    setNoveltyLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/novelty/summary');
      if (!response.ok) {
        return;
      }
      const data = await response.json();
      setNoveltyData({
        novelties: data.novelties || [],
        proofNote: data.proof_note || ''
      });
    } catch (error) {
      console.error('Failed to fetch novelty summary:', error);
    } finally {
      setNoveltyLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <section className="overview-section">
        <h2>System Overview</h2>
        <div className="stats-grid">
          <div className="stat-card" title="Counts logs after any simulated tampering">
            <div className="stat-header">
              <DatabaseIcon />
              <span className="stat-label">Active Log Entries</span>
            </div>
            <div className="stat-value">{stats.totalLogs}</div>
            <div className="stat-detail" title="Counts logs after any simulated tampering">Securely encrypted and chained</div>
          </div>

          <div className="stat-card" title="Forward-secure key evolution count">
            <div className="stat-header">
              <KeyIcon />
              <span className="stat-label">Key Generation</span>
            </div>
            <div className="stat-value">{stats.keyGeneration}</div>
            <div className="stat-detail">Forward-secure key evolution</div>
          </div>

          <div className="stat-card" title="Current Merkle root anchor">
            <div className="stat-header">
              <HashIcon />
              <span className="stat-label">Merkle Root</span>
            </div>
            <div className="stat-value hash-display">
              {stats.merkleRoot ? stats.merkleRoot.substring(0, 16) + '...' : 'N/A'}
            </div>
            <div className="stat-detail">Merkle integrity anchor</div>
          </div>

          <div className="stat-card" title="Primary encryption suite and TEE mode">
            <div className="stat-header">
              <ShieldIcon />
              <span className="stat-label">Crypto Suite</span>
            </div>
            <div className="stat-value">{stats.cryptoSuite}</div>
            <div className="stat-detail" title="TEE mode reported by the backend">TEE: {stats.teeMode}</div>
          </div>

          <div className="stat-card" title="Correlation snapshots across ECU chains">
            <div className="stat-header">
              <LinkIcon />
              <span className="stat-label">Cross-ECU Sync</span>
            </div>
            <div className="stat-value">{stats.correlationSnapshots}</div>
            <div className="stat-detail" title="Snapshots created every sync interval">Correlation snapshots</div>
          </div>

          <div className="stat-card" title="Indicates if the attack stack is active">
            <div className="stat-header">
              <AlertIcon />
              <span className="stat-label">Tamper Mode</span>
            </div>
            <div className="stat-value">{stats.tamperMode ? 'Active' : 'Normal'}</div>
            <div className="stat-detail" title="Active when attack stack is non-empty">
              Attack stack: {stats.attackCount}
            </div>
          </div>
        </div>
      </section>

      <section className="architecture-section">
        <h2>System Architecture</h2>
        <div className="architecture-diagram">
          <div className="component">
            <div className="component-header">
              <KeyIcon />
              <span className="component-title">Key Management</span>
            </div>
            <div className="component-description">
              <ul>
                <li>Master Key Derivation</li>
                <li>Forward Security</li>
                <li>Key Evolution (SHA-256)</li>
              </ul>
            </div>
          </div>

          <div className="arrow"><ChevronRightIcon /></div>

          <div className="component">
            <div className="component-header">
              <LockIcon />
              <span className="component-title">Encryption</span>
            </div>
            <div className="component-description">
              <ul>
                <li>ChaCha20-Poly1305</li>
                <li>Random nonce per Entry</li>
                <li>Authenticated encryption</li>
              </ul>
            </div>
          </div>

          <div className="arrow"><ChevronRightIcon /></div>

          <div className="component">
            <div className="component-header">
              <LinkIcon />
              <span className="component-title">Merkle Integrity</span>
            </div>
            <div className="component-description">
              <ul>
                <li>Merkle leaf hashing</li>
                <li>Proof-based verification</li>
                <li>Cross-ECU correlation</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="features-section">
        <h2>Key Features</h2>
        <div className="features-grid">
          <div className="feature-card">
            <ShieldCheckIcon />
            <h3>Confidentiality</h3>
            <p>All log data encrypted with ChaCha20-Poly1305 for strong AEAD protection</p>
          </div>
          <div className="feature-card">
            <CheckCircleIcon />
            <h3>Integrity</h3>
            <p>Merkle proofs ensure any modification is immediately detected</p>
          </div>
          <div className="feature-card">
            <RefreshIcon />
            <h3>Forward Security</h3>
            <p>Key evolution protects past logs even if current key is compromised</p>
          </div>
          <div className="feature-card">
            <AlertIcon />
            <h3>Tamper Classification</h3>
            <p>Identifies specific type of tampering: modification, deletion, reordering, or replacement</p>
          </div>
        </div>
      </section>

      <section className="novelty-section">
        <h2>Novelty & Proofs</h2>
        <p>
          Each item below includes a concise novelty summary plus a math rule that the backend enforces.
        </p>
        {noveltyLoading ? (
          <div className="novelty-empty">Loading novelty summary...</div>
        ) : (
          <div className="novelty-grid">
            {noveltyData.novelties.map((item) => (
              <details key={item.id} className="novelty-card">
                <summary>
                  <span className="novelty-title">{item.title}</span>
                  <span className="novelty-badge">Show Math</span>
                </summary>
                <div className="novelty-body">
                  <div className="novelty-row">
                    <span className="label">Novelty</span>
                    <span className="value">{item.novelty}</span>
                  </div>
                  {item.details && item.details.length > 0 && (
                    <div className="novelty-row">
                      <span className="label">Details</span>
                      <ul className="novelty-list">
                        {item.details.map((detail, index) => (
                          <li key={index}>{detail}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="novelty-row">
                    <span className="label">Math Rule</span>
                    <span className="value code">{item.math}</span>
                  </div>
                  {item.example && (
                    <div className="novelty-row">
                      <span className="label">Example</span>
                      <span className="value">{item.example}</span>
                    </div>
                  )}
                  {item.example_steps && item.example_steps.length > 0 && (
                    <div className="novelty-row">
                      <span className="label">Steps</span>
                      <ol className="novelty-steps">
                        {item.example_steps.map((step, index) => (
                          <li key={index}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                  <div className="novelty-row">
                    <span className="label">Why Better</span>
                    <span className="value">{item.why_better}</span>
                  </div>
                </div>
              </details>
            ))}
          </div>
        )}
        {noveltyData.proofNote && (
          <div className="novelty-note">{noveltyData.proofNote}</div>
        )}
      </section>

      <section className="demo-section">
        <h2>Quick Start</h2>
        <p>Populate the system with demo automotive log entries to test the verification and attack simulation features.</p>
        <button 
          className="demo-button"
          onClick={populateDemo}
          disabled={demoLoading}
        >
          {demoLoading ? <LoaderIcon /> : <PlayIcon />}
          <span>{demoLoading ? 'Loading...' : 'Populate Demo Data'}</span>
        </button>
        {stats.totalLogs > 0 && (
          <div className="demo-success">
            <CheckCircleIcon />
            <span>System contains {stats.totalLogs} log entries. Ready for testing!</span>
          </div>
        )}
      </section>

      <section className="workflow-section">
        <h2>System Workflow</h2>
        <div className="workflow-steps">
          <div className="step">
            <div className="step-number">1</div>
            <div className="step-content">
              <div className="step-title">Event Generated</div>
              <div className="step-description">ECU generates critical event (fault, error, etc.)</div>
            </div>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <div className="step-content">
              <div className="step-title">Encrypt & Sign</div>
              <div className="step-description">Data encrypted with evolved key, hashed with chain</div>
            </div>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <div className="step-content">
              <div className="step-title">Store Securely</div>
              <div className="step-description">Encrypted entry stored with metadata</div>
            </div>
          </div>
          <div className="step">
            <div className="step-number">4</div>
            <div className="step-content">
              <div className="step-title">Verify Later</div>
              <div className="step-description">Reconstruct hash chain to detect tampering</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
