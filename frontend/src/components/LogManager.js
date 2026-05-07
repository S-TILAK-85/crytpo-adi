import React, { useState, useEffect } from 'react';
import '../styles/LogManager.css';

// SVG Icons
const AlertTriangleIcon = () => (
  <svg className="event-icon warning" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

const XCircleIcon = () => (
  <svg className="event-icon danger" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="15" y1="9" x2="9" y2="15"/>
    <line x1="9" y1="9" x2="15" y2="15"/>
  </svg>
);

const ZapIcon = () => (
  <svg className="event-icon danger" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
);

const ActivityIcon = () => (
  <svg className="event-icon info" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
);

const AlertCircleIcon = () => (
  <svg className="event-icon danger" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
);

const PlusIcon = () => (
  <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/>
    <line x1="5" y1="12" x2="19" y2="12"/>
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

const ChevronDownIcon = () => (
  <svg className="chevron-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

const ChevronRightIcon = () => (
  <svg className="chevron-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);

const FileIcon = () => (
  <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
    <polyline points="10 9 9 9 8 9"/>
  </svg>
);

function LogManager({ onLogsUpdated, refreshToken }) {
  const [logs, setLogs] = useState([]);
  const [formData, setFormData] = useState({
    ecu_id: 'ECU_001',
    event_type: 'FAULT',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [expandedEntry, setExpandedEntry] = useState(null);

  useEffect(() => {
    fetchLogs();
  }, [refreshToken]);

  const fetchLogs = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/logs/all');
      const data = await response.json();
      setLogs(data.logs);
    } catch (error) {
      console.error('Failed to fetch logs:', error);
    }
  };

  const handleAddLog = async (e) => {
    e.preventDefault();
    
    if (!formData.message.trim()) {
      alert('Please enter a message');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/logs/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        await response.json();
        setFormData({ ...formData, message: '' });
        await fetchLogs();
        onLogsUpdated?.();
      }
    } catch (error) {
      console.error('Failed to add log:', error);
      alert('Failed to add log entry');
    } finally {
      setLoading(false);
    }
  };

  const eventTypeOptions = [
    { value: 'FAULT', label: 'Brake Fault', icon: AlertTriangleIcon },
    { value: 'ERROR', label: 'Engine Error', icon: XCircleIcon },
    { value: 'DEPLOY', label: 'Airbag Deploy', icon: ZapIcon },
    { value: 'DTC', label: 'Diagnostic Code', icon: ActivityIcon },
    { value: 'CRASH', label: 'Crash Event', icon: AlertCircleIcon }
  ];

  const ecuOptions = [
    'ECU_001', 'ECU_002', 'ECU_003', 'ECU_004', 'ECU_005'
  ];

  const getEventIcon = (eventType) => {
    const option = eventTypeOptions.find(o => o.value === eventType);
    if (option) {
      const IconComponent = option.icon;
      return <IconComponent />;
    }
    return <AlertTriangleIcon />;
  };

  return (
    <div className="log-manager">
      <section className="add-log-section">
        <h2>Add New Log Entry</h2>
        <form onSubmit={handleAddLog} className="log-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="ecu_id">ECU ID</label>
              <select
                id="ecu_id"
                value={formData.ecu_id}
                onChange={(e) => setFormData({ ...formData, ecu_id: e.target.value })}
              >
                {ecuOptions.map(ecu => (
                  <option key={ecu} value={ecu}>{ecu}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="event_type">Event Type</label>
              <select
                id="event_type"
                value={formData.event_type}
                onChange={(e) => setFormData({ ...formData, event_type: e.target.value })}
              >
                {eventTypeOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="message">Event Message</label>
            <textarea
              id="message"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Describe the event..."
              rows="3"
            />
          </div>

          <button 
            type="submit"
            className="submit-button"
            disabled={loading}
          >
            {loading ? <LoaderIcon /> : <PlusIcon />}
            <span>{loading ? 'Adding...' : 'Add Log Entry'}</span>
          </button>
        </form>
      </section>

      <section className="logs-list-section">
        <h2>Log Entries <span className="count-badge">{logs.length}</span></h2>
        {logs.length === 0 ? (
          <div className="empty-state">
            <FileIcon />
            <p>No log entries yet. Add one above or use the demo data from the Dashboard.</p>
          </div>
        ) : (
          <div className="logs-list">
            {logs.map((log, index) => (
              <div key={index} className={`log-entry ${expandedEntry === index ? 'expanded' : ''}`}>
                <div 
                  className="log-header"
                  onClick={() => setExpandedEntry(expandedEntry === index ? null : index)}
                  title="Click to expand details"
                >
                  <div className="log-summary">
                    <span className="entry-number">#{log.entry_number}</span>
                    <span className="event-badge">
                      {getEventIcon(log.event_type)}
                      <span>{log.event_type}</span>
                    </span>
                    <span className="ecu-id">{log.ecu_id}</span>
                    <span className="timestamp">{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                  <span className="expand-icon">
                    {expandedEntry === index ? <ChevronDownIcon /> : <ChevronRightIcon />}
                  </span>
                </div>

                {expandedEntry === index && (
                  <div className="log-details">
                    <div className="detail-row">
                      <span className="label">Encrypted Data</span>
                      <span className="value hash-value">{log.encrypted_data.substring(0, 50)}...</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Nonce/IV</span>
                      <span className="value">{log.nonce_or_iv}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Merkle Leaf</span>
                      <span className="value hash-value">{log.merkle_leaf}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Merkle Root</span>
                      <span className="value hash-value">{log.merkle_root}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Key Generation</span>
                      <span className="value">{log.key_generation}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default LogManager;
