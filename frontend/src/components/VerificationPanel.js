import React, { useEffect, useMemo, useState } from 'react';
import '../styles/VerificationPanel.css';

// SVG Icons
const ShieldCheckIcon = () => (
  <svg className="verify-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    <path d="M9 12l2 2 4-4"/>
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

const CheckCircleIcon = () => (
  <svg className="status-icon success" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
);

const XCircleIcon = () => (
  <svg className="status-icon danger" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="15" y1="9" x2="9" y2="15"/>
    <line x1="9" y1="9" x2="15" y2="15"/>
  </svg>
);

const HashIcon = () => (
  <svg className="guide-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="9" x2="20" y2="9"/>
    <line x1="4" y1="15" x2="20" y2="15"/>
    <line x1="10" y1="3" x2="8" y2="21"/>
    <line x1="16" y1="3" x2="14" y2="21"/>
  </svg>
);

const LinkIcon = () => (
  <svg className="guide-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
  </svg>
);

const SearchIcon = () => (
  <svg className="guide-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/>
    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

const FileTextIcon = () => (
  <svg className="guide-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
    <polyline points="10 9 9 9 8 9"/>
  </svg>
);

const AlertTriangleIcon = () => (
  <svg className="detail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

function VerificationPanel({ refreshToken }) {
  const [verificationResult, setVerificationResult] = useState(null);
  const [selectiveResult, setSelectiveResult] = useState(null);
  const [anomalyResult, setAnomalyResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectiveLoading, setSelectiveLoading] = useState(false);
  const [anomalyLoading, setAnomalyLoading] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [role, setRole] = useState('owner');
  const [entryNumber, setEntryNumber] = useState(1);
  const [logs, setLogs] = useState([]);
  const [selectiveError, setSelectiveError] = useState(null);
  const [reportResult, setReportResult] = useState(null);
  const [reportError, setReportError] = useState(null);

  const rolePolicy = useMemo(() => ({
    insurer: ['CRASH', 'DEPLOY'],
    oem: ['FAULT', 'ERROR', 'DTC'],
    regulator: ['FAULT', 'ERROR', 'DTC', 'CRASH', 'DEPLOY'],
    owner: ['FAULT', 'ERROR', 'DTC', 'CRASH', 'DEPLOY']
  }), []);

  const allowedEntries = useMemo(() => {
    const allowed = rolePolicy[role] || [];
    return logs.filter((entry) => allowed.includes(entry.event_type));
  }, [logs, role, rolePolicy]);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/logs/all');
        if (!response.ok) {
          return;
        }
        const data = await response.json();
        setLogs(data.logs || []);
      } catch (error) {
        console.error('Failed to fetch logs for verification:', error);
      }
    };

    fetchLogs();
  }, [refreshToken]);

  useEffect(() => {
    if (!allowedEntries.length) {
      return;
    }
    const hasEntry = allowedEntries.some((entry) => entry.entry_number === entryNumber);
    if (!hasEntry) {
      setEntryNumber(allowedEntries[0].entry_number);
    }
  }, [allowedEntries, entryNumber]);

  const verifyLogs = async () => {
    setLoading(true);
    setSelectiveError(null);
    setVerificationResult(null);
    setReportResult(null);
    setReportError(null);
    try {
      const response = await fetch('http://localhost:5000/api/verify/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });

      if (response.ok) {
        const data = await response.json();
        setVerificationResult(data);
      }
    } catch (error) {
      console.error('Failed to verify logs:', error);
      alert('Failed to verify logs');
    } finally {
      setLoading(false);
    }
  };

  const verifyEntry = async () => {
    setSelectiveLoading(true);
    setSelectiveError(null);
    setSelectiveResult(null);
    setReportError(null);
    try {
      const response = await fetch('http://localhost:5000/api/verify/entry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entry_number: entryNumber,
          role
        })
      });

      const data = await response.json();
      if (response.ok) {
        setSelectiveResult(data);
      } else {
        const allowed = data.allowed_events?.length ? ` Allowed events: ${data.allowed_events.join(', ')}.` : '';
        setSelectiveError((data.error || 'Failed to verify entry') + allowed);
      }
    } catch (error) {
      console.error('Failed to verify entry:', error);
      setSelectiveError('Failed to verify entry');
    } finally {
      setSelectiveLoading(false);
    }
  };

  const scanAnomalies = async () => {
    setAnomalyLoading(true);
    setSelectiveError(null);
    setAnomalyResult(null);
    setReportError(null);
    try {
      const response = await fetch('http://localhost:5000/api/anomaly/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });

      if (response.ok) {
        const data = await response.json();
        setAnomalyResult(data);
      } else {
        alert('Failed to scan anomalies');
      }
    } catch (error) {
      console.error('Failed to scan anomalies:', error);
      alert('Failed to scan anomalies');
    } finally {
      setAnomalyLoading(false);
    }
  };

  const generateReport = async () => {
    setReportLoading(true);
    setReportError(null);
    try {
      const response = await fetch('http://localhost:5000/api/verify/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });

      const data = await response.json();
      if (response.ok) {
        setReportResult(data);
        setVerificationResult(data.verification);
      } else {
        setReportError(data.error || 'Failed to generate report');
      }
    } catch (error) {
      console.error('Failed to generate report:', error);
      setReportError('Failed to generate report');
    } finally {
      setReportLoading(false);
    }
  };

  const downloadReport = () => {
    if (!reportResult?.report_markdown) {
      return;
    }
    const blob = new Blob([reportResult.report_markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `verification-report-${Date.now()}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="verification-panel">
      <section className="verification-intro">
        <h2>Log Verification & Integrity Checking</h2>
        <p>
          Verify integrity using Merkle proofs. The system recomputes leaf hashes and validates the
          Merkle root for tampering, deletion, or reordering.
        </p>
      </section>

      <section className="verification-controls">
        <button 
          className="verify-button"
          onClick={verifyLogs}
          disabled={loading}
          title="Recompute Merkle leaves and detect tampering"
        >
          {loading ? <LoaderIcon /> : <ShieldCheckIcon />}
          <span>{loading ? 'Verifying...' : 'Verify All Logs'}</span>
        </button>

        <button
          className="verify-button"
          onClick={generateReport}
          disabled={reportLoading}
          title="Generate a full verification report with math steps"
        >
          {reportLoading ? <LoaderIcon /> : <FileTextIcon />}
          <span>{reportLoading ? 'Generating...' : 'Generate Report'}</span>
        </button>
      </section>

      <section className="verification-controls">
        <div className="selective-controls">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="role" title="Role-based selective disclosure">Role</label>
              <select id="role" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="insurer">Insurer</option>
                <option value="oem">OEM</option>
                <option value="regulator">Regulator</option>
                <option value="owner">Owner</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="entry_number" title="Filtered to entries allowed for the selected role">Entry Number</label>
              {allowedEntries.length ? (
                <select
                  id="entry_number"
                  value={entryNumber}
                  onChange={(e) => setEntryNumber(parseInt(e.target.value, 10))}
                >
                  {allowedEntries.map((entry) => (
                    <option key={entry.entry_number} value={entry.entry_number}>
                      #{entry.entry_number} • {entry.event_type} • {entry.ecu_id}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="entry_number"
                  type="number"
                  min="1"
                  value={entryNumber}
                  disabled
                />
              )}
            </div>
          </div>

          <button
            className="verify-button"
            onClick={verifyEntry}
            disabled={selectiveLoading || allowedEntries.length === 0}
            title="Verify a single entry with role-based disclosure"
          >
            {selectiveLoading ? <LoaderIcon /> : <ShieldCheckIcon />}
            <span>{selectiveLoading ? 'Verifying...' : 'Verify Entry (Selective)'}</span>
          </button>

          {selectiveError && (
            <div className="inline-alert" role="alert">
              {selectiveError}
            </div>
          )}
          {!allowedEntries.length && logs.length > 0 && (
            <div className="inline-hint">
              No entries match this role. Switch role or add a matching event type.
            </div>
          )}
        </div>
      </section>

      {verificationResult && (
        <section className="verification-result">
          <div className={`result-card ${verificationResult.status.toLowerCase()}`}>
            <div className="result-header">
              {verificationResult.tamper_detected ? <XCircleIcon /> : <CheckCircleIcon />}
              <div className="result-header-text">
                <span className="status-badge">{verificationResult.status}</span>
                <span className="tamper-type">{verificationResult.tamper_type}</span>
              </div>
            </div>

            <div className="result-message">
              {verificationResult.message}
            </div>

            {verificationResult.explanation && (
              <div className="result-explanation">
                <strong>Why detected:</strong> {verificationResult.explanation}
              </div>
            )}
            {verificationResult.human_summary && (
              <div className="result-explanation">
                <strong>Plain summary:</strong> {verificationResult.human_summary}
              </div>
            )}

            <div className="result-stats">
              <div className="stat">
                <span className="stat-label">Total Entries</span>
                <span className="stat-value">{verificationResult.total_entries}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Compromised</span>
                <span className="stat-value">{verificationResult.compromised_entries}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Tamper Detected</span>
                <span className={`stat-value ${verificationResult.tamper_detected ? 'danger' : 'success'}`}>
                  {verificationResult.tamper_detected ? 'Yes' : 'No'}
                </span>
              </div>
            </div>

            {verificationResult.issue_breakdown && (
              <div className="issue-breakdown">
                <h3>Issue Breakdown</h3>
                <div className="issue-list">
                  {Object.entries(verificationResult.issue_breakdown).map(([issue, count]) => (
                    <div key={issue} className="issue-item">
                      <span className="issue-name">{issue}</span>
                      <span className="issue-count">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {verificationResult.details.length > 0 && (
              <div className="result-details">
                <h3>Tampering Details</h3>
                <div className="details-list">
                  {verificationResult.details.map((detail, index) => (
                    <div key={index} className="detail-item">
                      <div className="detail-header">
                        <AlertTriangleIcon />
                        <span className="detail-entry">Entry #{detail.entry}</span>
                      </div>
                      <div className="detail-content">
                        <div className="detail-issue">
                          <span className="label">Issue:</span> {detail.issue}
                        </div>
                        {detail.explanation && (
                          <div className="detail-issue">
                            <span className="label">Why:</span> {detail.explanation}
                          </div>
                        )}
                        {detail.expected && (
                          <div className="detail-expected">
                            <span className="label">Expected:</span> {detail.expected}
                          </div>
                        )}
                        {detail.found && (
                          <div className="detail-found">
                            <span className="label">Found:</span> {detail.found}
                          </div>
                        )}
                        {detail.computed_hash && (
                          <>
                            <div className="detail-computed">
                              <span className="label">Computed:</span> <span className="hash">{detail.computed_hash}</span>
                            </div>
                            <div className="detail-stored">
                              <span className="label">Stored:</span> <span className="hash">{detail.stored_hash}</span>
                            </div>
                          </>
                        )}
                        {detail.math && (
                          <details className="detail-proof">
                            <summary>Show Proof Math</summary>
                            <div className="detail-proof-content">
                              <div className="detail-issue">
                                <span className="label">Rule:</span> {detail.math.rule}
                              </div>
                              {detail.math.recomputed_leaf && (
                                <div className="detail-computed">
                                  <span className="label">Recomputed Leaf:</span> <span className="hash">{detail.math.recomputed_leaf}</span>
                                </div>
                              )}
                              {detail.math.stored_leaf && (
                                <div className="detail-stored">
                                  <span className="label">Stored Leaf:</span> <span className="hash">{detail.math.stored_leaf}</span>
                                </div>
                              )}
                            </div>
                          </details>
                        )}
                        {detail.steps && (
                          <details className="detail-proof">
                            <summary>Show Step-by-Step Explanation</summary>
                            <div className="detail-proof-content">
                              <ol className="detail-steps">
                                {detail.steps.map((step, stepIndex) => (
                                  <li key={stepIndex}>
                                    <span className="step-action">{step.action}:</span>{' '}
                                    <span className="step-detail">{step.detail}</span>
                                  </li>
                                ))}
                              </ol>
                            </div>
                          </details>
                        )}
                        {detail.root_steps && (
                          <details className="detail-proof">
                            <summary>Show Merkle Root Steps</summary>
                            <div className="detail-proof-content">
                              {detail.root_steps.map((level) => (
                                <div key={level.level} className="proof-level">
                                  <div className="proof-level-title">Level {level.level}</div>
                                  <ol className="detail-steps">
                                    {level.pairs.map((pair, pairIndex) => (
                                      <li key={pairIndex}>
                                        <span className="step-action">{pair.equation}:</span>{' '}
                                        <span className="step-detail">{pair.parent}</span>
                                      </li>
                                    ))}
                                  </ol>
                                </div>
                              ))}
                              {detail.root_steps_truncated && (
                                <div className="proof-note">Steps truncated for brevity.</div>
                              )}
                            </div>
                          </details>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {verificationResult.proof_summary && (
              <details className="proof-card">
                <summary>Show Math Proof Summary</summary>
                <div className="proof-content">
                  <div className="proof-row">
                    <span className="label">Leaf Rule</span>
                    <span className="value code">{verificationResult.proof_summary.leaf_rule}</span>
                  </div>
                  <div className="proof-row">
                    <span className="label">Expected Root</span>
                    <span className="value code">{verificationResult.proof_summary.expected_root || 'N/A'}</span>
                  </div>
                  <div className="proof-row">
                    <span className="label">Recomputed Root</span>
                    <span className="value code">{verificationResult.proof_summary.recomputed_root || 'N/A'}</span>
                  </div>
                  <div className="proof-row">
                    <span className="label">Root Match</span>
                    <span className="value">{verificationResult.proof_summary.root_match ? 'Yes' : 'No'}</span>
                  </div>
                  <div className="proof-row">
                    <span className="label">Expected Entries</span>
                    <span className="value">{verificationResult.proof_summary.expected_total}</span>
                  </div>
                  <div className="proof-row">
                    <span className="label">Observed Entries</span>
                    <span className="value">{verificationResult.proof_summary.observed_total}</span>
                  </div>
                  {verificationResult.proof_summary.root_steps && (
                    <div className="proof-row">
                      <span className="label">Root Steps</span>
                      <span className="value">{verificationResult.proof_summary.root_steps.length} level(s) shown</span>
                    </div>
                  )}
                </div>
              </details>
            )}
          </div>
        </section>
      )}

      {selectiveResult && (
        <section className="verification-result">
          <div className={`result-card ${selectiveResult.status.toLowerCase()}`}>
            <div className="result-header">
              {selectiveResult.verified ? <CheckCircleIcon /> : <XCircleIcon />}
              <div className="result-header-text">
                <span className="status-badge">{selectiveResult.status}</span>
                <span className="tamper-type">Selective Disclosure</span>
              </div>
            </div>

            <div className="result-message">
              Role: {selectiveResult.role}
            </div>

            <div className="result-stats">
              <div className="stat">
                <span className="stat-label">Entry</span>
                <span className="stat-value">#{selectiveResult.disclosed_entry.entry_number}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Event</span>
                <span className="stat-value">{selectiveResult.disclosed_entry.event_type}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Severity</span>
                <span className="stat-value">{selectiveResult.disclosed_entry.event_severity}</span>
              </div>
            </div>

            <div className="result-details">
              <h3>Merkle Proof</h3>
              <div className="details-list">
                {selectiveResult.merkle_proof.map((step, index) => (
                  <div key={index} className="detail-item">
                    <div className="detail-header">
                      <AlertTriangleIcon />
                      <span className="detail-entry">Step {index + 1}</span>
                    </div>
                    <div className="detail-content">
                      <div className="detail-issue">
                        <span className="label">Position:</span> {step.position}
                      </div>
                      <div className="detail-issue">
                        <span className="label">Hash:</span> <span className="hash">{step.hash}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {selectiveResult.proof_explanation && (
              <details className="proof-card">
                <summary>Explain the Math</summary>
                <div className="proof-content">
                  <div className="proof-row">
                    <span className="label">Leaf Rule</span>
                    <span className="value code">{selectiveResult.proof_explanation.leaf_rule}</span>
                  </div>
                  <div className="proof-row">
                    <span className="label">Proof Rule</span>
                    <span className="value">{selectiveResult.proof_explanation.proof_rule}</span>
                  </div>
                  <div className="proof-row">
                    <span className="label">Root Rule</span>
                    <span className="value">{selectiveResult.proof_explanation.root_rule}</span>
                  </div>
                  {selectiveResult.proof_explanation.steps && (
                    <div className="proof-row">
                      <span className="label">Steps</span>
                      <div className="value">
                        <ol className="proof-steps">
                          {selectiveResult.proof_explanation.steps.map((step, index) => (
                            <li key={index}>{step}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  )}
                </div>
              </details>
            )}
          </div>
        </section>
      )}

      {reportResult && (
        <section className="report-section">
          <h3>Verification Report</h3>
          <div className="report-summary">
            {reportResult.report_summary}
          </div>
          <div className="report-actions">
            <button className="verify-button" onClick={downloadReport} title="Download markdown report">
              <FileTextIcon />
              <span>Download Markdown</span>
            </button>
          </div>
          <details className="report-card">
            <summary>View Markdown Report</summary>
            <pre className="report-output">{reportResult.report_markdown}</pre>
          </details>
          <details className="report-card">
            <summary>View Raw JSON</summary>
            <pre className="report-output">{JSON.stringify(reportResult.verification, null, 2)}</pre>
          </details>
        </section>
      )}

      {reportError && (
        <section className="report-section">
          <div className="inline-alert" role="alert">{reportError}</div>
        </section>
      )}

      <section className="verification-controls">
        <button
          className="verify-button"
          onClick={scanAnomalies}
          disabled={anomalyLoading}
          title="Run ML anomaly scan and integrity cross-check"
        >
          {anomalyLoading ? <LoaderIcon /> : <SearchIcon />}
          <span>{anomalyLoading ? 'Scanning...' : 'Run Anomaly Scan'}</span>
        </button>
      </section>

      {anomalyResult && (
        <section className="verification-result">
          <div className={`result-card ${anomalyResult.status === 'CLEAN' ? 'verified' : 'compromised'}`}>
            <div className="result-header">
              {anomalyResult.status === 'CLEAN' ? <CheckCircleIcon /> : <XCircleIcon />}
              <div className="result-header-text">
                <span className="status-badge">{anomalyResult.status}</span>
                <span className="tamper-type">Anomaly Scan</span>
              </div>
            </div>
            <div className="result-message">
              {anomalyResult.anomalies.length === 0
                ? 'No anomalies detected'
                : `Anomalies detected: ${anomalyResult.anomalies.length}`}
            </div>

            <div className="result-stats">
              <div className="stat">
                <span className="stat-label">Total Scanned</span>
                <span className="stat-value">{anomalyResult.stats?.total ?? logs.length}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Integrity Issues</span>
                <span className="stat-value">{anomalyResult.stats?.integrity_issues ?? 0}</span>
              </div>
              <div className="stat">
                <span className="stat-label">ML Flags</span>
                <span className="stat-value">{anomalyResult.stats?.ml_anomalies ?? 0}</span>
              </div>
            </div>

            {anomalyResult.anomalies.length > 0 && (
              <div className="anomaly-list">
                <h3>Flagged Entries</h3>
                <div className="details-list">
                  {anomalyResult.anomalies.map((entry, index) => (
                    <div key={index} className="detail-item">
                      <div className="detail-header">
                        <AlertTriangleIcon />
                        <span className="detail-entry">Entry #{entry.entry_number}</span>
                      </div>
                      <div className="detail-content">
                        <div className="detail-issue">
                          <span className="label">Reason:</span> {entry.reason || entry.issue || 'flagged'}
                        </div>
                        {entry.explanation && (
                          <div className="detail-issue">
                            <span className="label">Explain:</span> {entry.explanation}
                          </div>
                        )}
                        {entry.steps && (
                          <details className="detail-proof">
                            <summary>Show Step-by-Step Explanation</summary>
                            <div className="detail-proof-content">
                              <ol className="detail-steps">
                                {entry.steps.map((step, stepIndex) => (
                                  <li key={stepIndex}>
                                    <span className="step-action">{step.action}:</span>{' '}
                                    <span className="step-detail">{step.detail}</span>
                                  </li>
                                ))}
                              </ol>
                            </div>
                          </details>
                        )}
                        {entry.event_type && (
                          <div className="detail-found">
                            <span className="label">Event:</span> {entry.event_type}
                          </div>
                        )}
                        {entry.ecu_id && (
                          <div className="detail-found">
                            <span className="label">ECU:</span> {entry.ecu_id}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="verification-guide">
        <h3>How It Works</h3>
        <div className="guide-content">
          <div className="guide-step">
            <div className="step-icon-wrapper">
              <HashIcon />
            </div>
            <div className="step-text">
              <strong>Merkle Root Validation</strong>
              <span>Recomputes leaves and verifies the Merkle root</span>
            </div>
          </div>
          <div className="guide-step">
            <div className="step-icon-wrapper">
              <LinkIcon />
            </div>
            <div className="step-text">
              <strong>Linked Hash Check</strong>
              <span>Verifies each entry references the correct previous hash</span>
            </div>
          </div>
          <div className="guide-step">
            <div className="step-icon-wrapper">
              <SearchIcon />
            </div>
            <div className="step-text">
              <strong>Tamper Classification</strong>
              <span>Identifies the specific type of attack detected</span>
            </div>
          </div>
          <div className="guide-step">
            <div className="step-icon-wrapper">
              <FileTextIcon />
            </div>
            <div className="step-text">
              <strong>Forensic Report</strong>
              <span>Pinpoints exactly which entries have been compromised</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default VerificationPanel;
