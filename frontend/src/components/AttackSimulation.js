import React, { useEffect, useState } from 'react';
import '../styles/AttackSimulation.css';

// SVG Icons
const EditIcon = () => (
  <svg className="attack-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);

const TrashIcon = () => (
  <svg className="attack-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
    <line x1="10" y1="11" x2="10" y2="17"/>
    <line x1="14" y1="11" x2="14" y2="17"/>
  </svg>
);

const ShuffleIcon = () => (
  <svg className="attack-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 3 21 3 21 8"/>
    <line x1="4" y1="20" x2="21" y2="3"/>
    <polyline points="21 16 21 21 16 21"/>
    <line x1="15" y1="15" x2="21" y2="21"/>
    <line x1="4" y1="4" x2="9" y2="9"/>
  </svg>
);

const ScissorsIcon = () => (
  <svg className="attack-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="6" cy="6" r="3"/>
    <circle cx="6" cy="18" r="3"/>
    <line x1="20" y1="4" x2="8.12" y2="15.88"/>
    <line x1="14.47" y1="14.48" x2="20" y2="20"/>
    <line x1="8.12" y1="8.12" x2="12" y2="12"/>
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

const CheckIcon = () => (
  <svg className="lesson-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const AlertTriangleIcon = () => (
  <svg className="detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

const ShieldIcon = () => (
  <svg className="theory-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

const KeyIcon = () => (
  <svg className="theory-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
  </svg>
);

const LockIcon = () => (
  <svg className="theory-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

function AttackSimulation({ onSystemUpdate, refreshToken }) {
  const [selectedAttack, setSelectedAttack] = useState(null);
  const [attackResult, setAttackResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [attackHistory, setAttackHistory] = useState([]);
  const [resetting, setResetting] = useState(false);
  const [formData, setFormData] = useState({
    entry_number: 1,
    entry1: 1,
    entry2: 2,
    keep_count: 1
  });

  const attacks = [
    {
      id: 'modify',
      name: 'Entry Modification',
      icon: EditIcon,
      description: 'Attacker modifies the content of a log entry',
      endpoint: '/api/attack/modify',
      params: ['entry_number']
    },
    {
      id: 'delete',
      name: 'Entry Deletion',
      icon: TrashIcon,
      description: 'Attacker deletes a log entry from the chain',
      endpoint: '/api/attack/delete',
      params: ['entry_number']
    },
    {
      id: 'reorder',
      name: 'Entry Reordering',
      icon: ShuffleIcon,
      description: 'Attacker swaps the positions of two entries',
      endpoint: '/api/attack/reorder',
      params: ['entry1', 'entry2']
    },
    {
      id: 'truncate',
      name: 'Log Truncation',
      icon: ScissorsIcon,
      description: 'Attacker truncates the log to hide recent events',
      endpoint: '/api/attack/truncate',
      params: ['keep_count']
    }
  ];

  const fetchAttackHistory = async () => {
    setHistoryLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/attack/history');
      if (!response.ok) {
        return;
      }
      const data = await response.json();
      setAttackHistory(data.attack_stack || []);
    } catch (error) {
      console.error('Failed to fetch attack history:', error);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchAttackHistory();
  }, [refreshToken]);

  const simulateAttack = async (attack) => {
    setLoading(true);
    try {
      const params = {};
      attack.params.forEach(param => {
        params[param] = formData[param];
      });

      const response = await fetch(`http://localhost:5000${attack.endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });

      if (response.ok) {
        const data = await response.json();
        setAttackResult({
          ...data,
          attack_name: attack.name
        });
        await fetchAttackHistory();
        onSystemUpdate?.();
      }
    } catch (error) {
      console.error('Failed to simulate attack:', error);
      alert('Failed to simulate attack');
    } finally {
      setLoading(false);
    }
  };

  const resetSystem = async () => {
    setResetting(true);
    try {
      const response = await fetch('http://localhost:5000/api/system/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keep_master_key: true })
      });
      if (response.ok) {
        setAttackResult(null);
        setSelectedAttack(null);
        await fetchAttackHistory();
        onSystemUpdate?.();
      }
    } catch (error) {
      console.error('Failed to reset system:', error);
      alert('Failed to reset system');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="attack-simulation">
      <section className="simulation-intro">
        <h2>Tampering Attack Simulation</h2>
        <p>
          Demonstrate how the system detects various tampering attacks. Select an attack type, 
          configure parameters, and see how the verification system catches the tampering.
        </p>
      </section>

      <section className="attacks-grid">
        {attacks.map(attack => {
          const IconComponent = attack.icon;
          return (
            <div 
              key={attack.id}
              className={`attack-card ${selectedAttack?.id === attack.id ? 'selected' : ''}`}
              onClick={() => setSelectedAttack(attack)}
              title={attack.description}
            >
              <div className="attack-icon-wrapper">
                <IconComponent />
              </div>
              <h3>{attack.name}</h3>
              <p>{attack.description}</p>
            </div>
          );
        })}
      </section>

      {selectedAttack && (
        <section className="attack-controls">
          <h3>Attack Configuration: {selectedAttack.name}</h3>
          
          <div className="form-group">
            {selectedAttack.params.includes('entry_number') && (
              <div className="control">
                <label htmlFor="entry_number">Entry Number to Modify</label>
                <input
                  type="number"
                  id="entry_number"
                  value={formData.entry_number}
                  onChange={(e) => setFormData({ ...formData, entry_number: parseInt(e.target.value) })}
                  min="1"
                />
              </div>
            )}

            {selectedAttack.params.includes('entry1') && (
              <>
                <div className="control">
                  <label htmlFor="entry1">First Entry to Swap</label>
                  <input
                    type="number"
                    id="entry1"
                    value={formData.entry1}
                    onChange={(e) => setFormData({ ...formData, entry1: parseInt(e.target.value) })}
                    min="1"
                  />
                </div>
                <div className="control">
                  <label htmlFor="entry2">Second Entry to Swap</label>
                  <input
                    type="number"
                    id="entry2"
                    value={formData.entry2}
                    onChange={(e) => setFormData({ ...formData, entry2: parseInt(e.target.value) })}
                    min="1"
                  />
                </div>
              </>
            )}

            {selectedAttack.params.includes('keep_count') && (
              <div className="control">
                <label htmlFor="keep_count">Number of Entries to Keep</label>
                <input
                  type="number"
                  id="keep_count"
                  value={formData.keep_count}
                  onChange={(e) => setFormData({ ...formData, keep_count: parseInt(e.target.value) })}
                  min="0"
                />
              </div>
            )}
          </div>

          <button 
            className="simulate-button"
            onClick={() => simulateAttack(selectedAttack)}
            disabled={loading}
            title="Apply this attack to the active log chain"
          >
            {loading ? <LoaderIcon /> : <PlayIcon />}
            <span>{loading ? 'Simulating...' : 'Simulate Attack'}</span>
          </button>
        </section>
      )}

      <section className="attack-history">
        <div className="history-header">
          <h3>Attack Stack</h3>
          <button
            className="reset-button"
            onClick={resetSystem}
            disabled={resetting}
            title="Reset system logs and clear all attacks"
          >
            {resetting ? <LoaderIcon /> : <TrashIcon />}
            <span>{resetting ? 'Resetting...' : 'Reset System'}</span>
          </button>
        </div>
        {historyLoading ? (
          <div className="history-empty">Loading attack history...</div>
        ) : attackHistory.length === 0 ? (
          <div className="history-empty">No attacks applied yet.</div>
        ) : (
          <div className="history-list">
            {attackHistory.map((attack) => (
              <details key={attack.id} className="history-item">
                <summary>
                  <span className="history-title">#{attack.id} {attack.attack_type.split('_').join(' ')}</span>
                  <span className="history-status">{attack.verification_status}</span>
                </summary>
                <div className="history-details">
                  <div className="history-row">
                    <span className="label">Timestamp</span>
                    <span className="value">{attack.timestamp}</span>
                  </div>
                  <div className="history-row">
                    <span className="label">Params</span>
                    <span className="value">{JSON.stringify(attack.params)}</span>
                  </div>
                  <div className="history-row">
                    <span className="label">Tamper Type</span>
                    <span className="value">{attack.tamper_type}</span>
                  </div>
                  <div className="history-row">
                    <span className="label">Compromised</span>
                    <span className="value">{attack.compromised_entries}</span>
                  </div>
                </div>
              </details>
            ))}
          </div>
        )}
      </section>

      {attackResult && (
        <section className="attack-result">
          <div className={`result-card ${attackResult.verification_result.status.toLowerCase()}`}>
            <h3>Attack Simulation Result</h3>
            
            <div className="attack-info">
              <div className="info-row">
                <span className="label">Attack Type</span>
                <span className="value">{attackResult.attack_name}</span>
              </div>
              {attackResult.target_entry && (
                <div className="info-row">
                  <span className="label">Target Entry</span>
                  <span className="value">#{attackResult.target_entry}</span>
                </div>
              )}
              {attackResult.swapped_entries && (
                <div className="info-row">
                  <span className="label">Swapped Entries</span>
                  <span className="value">#{attackResult.swapped_entries[0]} ↔ #{attackResult.swapped_entries[1]}</span>
                </div>
              )}
              {attackResult.kept_entries !== undefined && (
                <div className="info-row">
                  <span className="label">Entries Remaining</span>
                  <span className="value">{attackResult.kept_entries}</span>
                </div>
              )}
            </div>

            <div className="verification-section">
              <h4>Verification Result</h4>
              <div className={`status-badge ${attackResult.verification_result.status.toLowerCase()}`}>
                {attackResult.verification_result.status}
              </div>
              <div className="message">
                {attackResult.verification_result.message}
              </div>
              <div className="tamper-type">
                <span className="label">Tamper Classification:</span> {attackResult.verification_result.tamper_type}
              </div>

              {attackResult.verification_result.details.length > 0 && (
                <div className="detection-details">
                  <h5>Detection Details</h5>
                  <div className="details-list">
                    {attackResult.verification_result.details.slice(0, 5).map((detail, index) => (
                      <div key={index} className="detail-item">
                        <AlertTriangleIcon />
                        <span className="entry-ref">Entry #{detail.entry}:</span>
                        <span className="issue">{detail.issue}</span>
                      </div>
                    ))}
                    {attackResult.verification_result.details.length > 5 && (
                      <div className="more-details">
                        +{attackResult.verification_result.details.length - 5} more issues...
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <section className="lesson-section">
            <h4>What This Demonstrates</h4>
            <div className="lesson-content">
              {attackResult.attack_type === 'ENTRY_MODIFICATION' && (
                <p>
                  <CheckIcon />
                  <span><strong>Hash Sensitivity:</strong> Modifying even a single byte of encrypted data 
                  changes the hash completely, breaking the entire chain and making the attack immediately 
                  detectable.</span>
                </p>
              )}
              {attackResult.attack_type === 'ENTRY_DELETION' && (
                <p>
                  <CheckIcon />
                  <span><strong>Chain Integrity:</strong> Deleting an entry breaks the hash chain because 
                  the next entry's "previous hash" no longer matches any existing entry.</span>
                </p>
              )}
              {attackResult.attack_type === 'ENTRY_REORDERING' && (
                <p>
                  <CheckIcon />
                  <span><strong>Sequence Validation:</strong> Entry numbers must be sequential. Swapping 
                  entries breaks both the numbering and the hash chain.</span>
                </p>
              )}
              {attackResult.attack_type === 'TRUNCATION' && (
                <p>
                  <CheckIcon />
                  <span><strong>Forensic Trail:</strong> Truncating logs removes evidence of recent events, 
                  but the discrepancy in entry numbers reveals the attack.</span>
                </p>
              )}
            </div>
          </section>
        </section>
      )}

      <section className="attack-theory">
        <h3>Security Theory</h3>
        <div className="theory-content">
          <div className="theory-item">
            <ShieldIcon />
            <div className="theory-text">
              <h4>Why Hash Chaining Works</h4>
              <p>
                Each entry's hash depends on the previous hash. This creates a cryptographic chain where 
                modifying one entry invalidates all subsequent entries. It's computationally infeasible 
                to forge a valid chain without the original keys.
              </p>
            </div>
          </div>
          <div className="theory-item">
            <KeyIcon />
            <div className="theory-text">
              <h4>Forward Security</h4>
              <p>
                Keys evolve forward only. Once a key is used and deleted, an attacker cannot use a 
                compromised current key to recompute past keys. This protects the historical integrity.
              </p>
            </div>
          </div>
          <div className="theory-item">
            <LockIcon />
            <div className="theory-text">
              <h4>Encryption Purpose</h4>
              <p>
                AES-256 encryption ensures that only authorized parties with the keys can read the log 
                contents. Confidentiality is maintained even if the hash chain is visible.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AttackSimulation;
