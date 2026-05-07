import React, { useState, useEffect } from 'react';
import '../styles/SystemStatus.css';

// SVG Icons
const RefreshIcon = () => (
  <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10"/>
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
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

const DownloadIcon = () => (
  <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);

const ActivityIcon = () => (
  <svg className="status-card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
);

const LockIcon = () => (
  <svg className="status-card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

const HashIcon = () => (
  <svg className="status-card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="9" x2="20" y2="9"/>
    <line x1="4" y1="15" x2="20" y2="15"/>
    <line x1="10" y1="3" x2="8" y2="21"/>
    <line x1="16" y1="3" x2="14" y2="21"/>
  </svg>
);

const LinkIcon = () => (
  <svg className="status-card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
  </svg>
);

const CheckCircleIcon = () => (
  <svg className="status-indicator online" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
);

const XCircleIcon = () => (
  <svg className="status-indicator offline" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="15" y1="9" x2="9" y2="15"/>
    <line x1="9" y1="9" x2="15" y2="15"/>
  </svg>
);

const ServerIcon = () => (
  <svg className="info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="8" rx="2" ry="2"/>
    <rect x="2" y="14" width="20" height="8" rx="2" ry="2"/>
    <line x1="6" y1="6" x2="6.01" y2="6"/>
    <line x1="6" y1="18" x2="6.01" y2="18"/>
  </svg>
);

const ShieldIcon = () => (
  <svg className="info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

const KeyIcon = () => (
  <svg className="info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
  </svg>
);

function SystemStatus({ refreshToken }) {
  const [status, setStatus] = useState(null);
  const [logs, setLogs] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [refreshToken]);

  const fetchStatus = async () => {
    try {
      const [statusRes, logsRes] = await Promise.all([
        fetch('http://localhost:5000/api/system/status'),
        fetch('http://localhost:5000/api/logs/all')
      ]);

      if (statusRes.ok) {
        const statusData = await statusRes.json();
        setStatus(statusData);
      }

      if (logsRes.ok) {
        const logsData = await logsRes.json();
        setLogs(logsData.logs);
      }
    } catch (error) {
      console.error('Failed to fetch status:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStatus();
  };

  const exportLogs = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/logs/export');
      const data = await response.json();
      
      const element = document.createElement('a');
      element.setAttribute('href', 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2)));
      element.setAttribute('download', `automotive-logs-${new Date().toISOString()}.json`);
      element.style.display = 'none';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    } catch (error) {
      console.error('Failed to export logs:', error);
      alert('Failed to export logs');
    }
  };

  return (
    <div className="system-status">
      <section className="status-header">
        <h2>System Status & Diagnostics</h2>
        <button 
          className="refresh-button"
          onClick={handleRefresh}
          disabled={refreshing}
          title="Refresh system status and logs"
        >
          {refreshing ? <LoaderIcon /> : <RefreshIcon />}
          <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
        </button>
      </section>

      {status && (
        <section className="status-cards">
          <div className="status-card" title="Live system counters and tamper mode">
            <div className="status-card-header">
              <ActivityIcon />
              <h3>System State</h3>
            </div>
            <div className="status-content">
              <div className="status-item">
                <span className="label">Status</span>
                <span className={`value status-value ${status.initialized ? 'online' : 'offline'}`}>
                  {status.initialized ? <CheckCircleIcon /> : <XCircleIcon />}
                  <span>{status.initialized ? 'Online' : 'Offline'}</span>
                </span>
              </div>
              <div className="status-item">
                <span className="label">Active Entries</span>
                <span className="value">{status.active_logs ?? status.total_logs}</span>
              </div>
              <div className="status-item">
                <span className="label">Key Generations</span>
                <span className="value">{status.key_generation}</span>
              </div>
              <div className="status-item">
                <span className="label">Tamper Mode</span>
                <span className="value">{status.tamper_mode ? 'Active' : 'Normal'}</span>
              </div>
              <div className="status-item">
                <span className="label">Attack Stack</span>
                <span className="value">{status.attack_stack_count ?? 0}</span>
              </div>
            </div>
          </div>

          <div className="status-card" title="Encryption suite and integrity configuration">
            <div className="status-card-header">
              <LockIcon />
              <h3>Cryptographic Parameters</h3>
            </div>
            <div className="status-content">
              <div className="status-item">
                <span className="label">Encryption</span>
                <span className="value">{status.crypto_suite}</span>
              </div>
              <div className="status-item">
                <span className="label">Hashing</span>
                <span className="value">SHA-256 (Merkle leaves)</span>
              </div>
              <div className="status-item">
                <span className="label">Key Evolution</span>
                <span className="value">Forward Secure + TEE ({status.tee_status?.mode})</span>
              </div>
            </div>
          </div>

          <div className="status-card" title="Merkle root anchor for integrity verification">
            <div className="status-card-header">
              <HashIcon />
              <h3>Merkle Root Anchor</h3>
            </div>
            <div className="status-content">
              <div className="hash-display">
                {status.merkle_root ? (
                  <>
                    <span className="hash-prefix">{status.merkle_root.substring(0, 32)}</span>
                    <span className="hash-suffix">{status.merkle_root.substring(32)}</span>
                  </>
                ) : (
                  <span className="value">No anchor (empty chain)</span>
                )}
              </div>
              <p className="description">Merkle root of encrypted log entries</p>
            </div>
          </div>
        </section>
      )}

      {status && (
        <section className="status-cards">
          <div className="status-card" title="TEE adapter runtime status">
            <div className="status-card-header">
              <ShieldIcon />
              <h3>TEE Status</h3>
            </div>
            <div className="status-content">
              <div className="status-item">
                <span className="label">Mode</span>
                <span className="value">{status.tee_status?.mode || 'software'}</span>
              </div>
              <div className="status-item">
                <span className="label">TEE ID</span>
                <span className="value">{status.tee_status?.tee_id || 'N/A'}</span>
              </div>
              <div className="status-item">
                <span className="label">Attestation</span>
                <span className="value">{status.tee_status?.attestation || 'N/A'}</span>
              </div>
            </div>
          </div>

          <div className="status-card" title="Cross-ECU correlation snapshots">
            <div className="status-card-header">
              <LinkIcon />
              <h3>Cross-ECU Correlation</h3>
            </div>
            <div className="status-content">
              <div className="status-item">
                <span className="label">Snapshots</span>
                <span className="value">{status.correlation_snapshots}</span>
              </div>
              <div className="status-item">
                <span className="label">ECUs Tracked</span>
                <span className="value">{logs.length ? new Set(logs.map(log => log.ecu_id)).size : 0}</span>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="actions-section">
        <h3>Actions</h3>
        <div className="actions-grid">
          <button className="action-button" onClick={exportLogs}>
            <DownloadIcon />
            <span>Export Logs</span>
          </button>
        </div>
      </section>

      <section className="logs-statistics">
        <h3>Log Entry Statistics</h3>
        {logs.length > 0 ? (
          <div className="stats-content">
            <div className="stat-item">
              <span className="label">Total Entries</span>
              <span className="value">{logs.length}</span>
            </div>

            <div className="event-breakdown">
              <h4>Event Type Breakdown</h4>
              <div className="breakdown-items">
                {['FAULT', 'ERROR', 'DEPLOY', 'DTC', 'CRASH'].map(type => {
                  const count = logs.filter(log => log.event_type === type).length;
                  return (
                    <div key={type} className="breakdown-item">
                      <span className="type-label">{type}</span>
                      <span className="type-count">{count}</span>
                      {count > 0 && (
                        <div className="type-bar">
                          <div 
                            className="type-bar-fill"
                            style={{ width: `${(count / logs.length) * 100}%` }}
                          ></div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="ecu-breakdown">
              <h4>ECU Distribution</h4>
              <div className="breakdown-items">
                {Array.from(new Set(logs.map(log => log.ecu_id))).sort().map(ecu => {
                  const count = logs.filter(log => log.ecu_id === ecu).length;
                  return (
                    <div key={ecu} className="breakdown-item">
                      <span className="ecu-label">{ecu}</span>
                      <span className="ecu-count">{count}</span>
                      {count > 0 && (
                        <div className="ecu-bar">
                          <div 
                            className="ecu-bar-fill"
                            style={{ width: `${(count / logs.length) * 100}%` }}
                          ></div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="timeline">
              <h4>Recent Entries</h4>
              <div className="timeline-items">
                {logs.slice(-5).reverse().map((log, index) => (
                  <div key={index} className="timeline-item">
                    <span className="timeline-number">#{log.entry_number}</span>
                    <span className="timeline-event">{log.event_type}</span>
                    <span className="timeline-ecu">{log.ecu_id}</span>
                    <span className="timeline-time">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="empty-stats">
            <p>No log entries yet. Add entries to see statistics.</p>
          </div>
        )}
      </section>

      <section className="system-info">
        <h3>System Information</h3>
        <div className="info-grid">
          <div className="info-item">
            <ServerIcon />
            <div className="info-text">
              <h4>Architecture</h4>
              <p>Python Flask Backend + React Frontend</p>
            </div>
          </div>
          <div className="info-item">
            <LockIcon />
            <div className="info-text">
              <h4>Encryption Standard</h4>
              <p>ChaCha20-Poly1305 (AEAD)</p>
            </div>
          </div>
          <div className="info-item">
            <KeyIcon />
            <div className="info-text">
              <h4>Hash Algorithm</h4>
              <p>SHA-256 (Merkle leaves)</p>
            </div>
          </div>
          <div className="info-item">
            <ShieldIcon />
            <div className="info-text">
              <h4>Security Model</h4>
              <p>Forward-Secure Logging with Hash Chaining</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default SystemStatus;
