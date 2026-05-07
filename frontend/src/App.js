import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import LogManager from './components/LogManager';
import VerificationPanel from './components/VerificationPanel';
import AttackSimulation from './components/AttackSimulation';
import SystemStatus from './components/SystemStatus';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [systemInitialized, setSystemInitialized] = useState(false);
  const [systemRevision, setSystemRevision] = useState(0);

  const refreshSystem = useCallback(() => {
    setSystemRevision((prev) => prev + 1);
  }, []);

  const initializeSystem = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:5000/api/system/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      
      if (response.ok) {
        setSystemInitialized(true);
        refreshSystem();
      }
    } catch (error) {
      console.error('Failed to initialize system:', error);
    }
  }, [refreshSystem]);

  useEffect(() => {
    initializeSystem();
  }, [initializeSystem]);

  return (
    <div className="App">
      <Header />
      
      {!systemInitialized ? (
        <div className="initialization-message">
          <div className="spinner"></div>
          <p>Initializing Cryptographic System...</p>
        </div>
      ) : (
        <div className="main-container">
          <nav className="tab-navigation">
            <button 
              className={`tab-button ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              Dashboard
            </button>
            <button 
              className={`tab-button ${activeTab === 'logs' ? 'active' : ''}`}
              onClick={() => setActiveTab('logs')}
            >
              Log Manager
            </button>
            <button 
              className={`tab-button ${activeTab === 'verify' ? 'active' : ''}`}
              onClick={() => setActiveTab('verify')}
            >
              Verification
            </button>
            <button 
              className={`tab-button ${activeTab === 'attack' ? 'active' : ''}`}
              onClick={() => setActiveTab('attack')}
            >
              Attack Simulation
            </button>
            <button 
              className={`tab-button ${activeTab === 'status' ? 'active' : ''}`}
              onClick={() => setActiveTab('status')}
            >
              System Status
            </button>
          </nav>

          <div className="tab-content">
            {activeTab === 'dashboard' && (
              <Dashboard onSystemUpdate={refreshSystem} refreshToken={systemRevision} />
            )}
            {activeTab === 'logs' && (
              <LogManager onLogsUpdated={refreshSystem} refreshToken={systemRevision} />
            )}
            {activeTab === 'verify' && (
              <VerificationPanel refreshToken={systemRevision} />
            )}
            {activeTab === 'attack' && (
              <AttackSimulation onSystemUpdate={refreshSystem} refreshToken={systemRevision} />
            )}
            {activeTab === 'status' && (
              <SystemStatus refreshToken={systemRevision} onSystemUpdate={refreshSystem} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
