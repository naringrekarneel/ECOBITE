import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';

export const Settings: React.FC = () => {
  const { logout } = useAuth();
  const [theme, setTheme] = useState<'Dark' | 'Light'>('Dark');
  const [syncEnabled, setSyncEnabled] = useState(false);
  const [notifications, setNotifications] = useState(true);

  const handleExportData = () => {
    // Mock export function
    alert('Your data has been exported as EcoBite_Data.json');
  };

  const handleDeleteData = () => {
    if (window.confirm('Are you sure you want to delete all local data? This cannot be undone.')) {
      logout(); // This clears localStorage in our current setup
      alert('Local data deleted. You have been logged out.');
    }
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#121212', color: '#FFFFFF', minHeight: '100vh', paddingBottom: '80px' }}>
      
      <header style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', margin: 0 }}>Settings</h1>
      </header>

      {/* Preferences Section */}
      <section style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '14px', color: '#A0A0A0', textTransform: 'uppercase', marginBottom: '16px' }}>Preferences</h2>
        
        <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '16px', overflow: 'hidden' }}>
          
          <div style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Theme</span>
            <select 
              value={theme}
              onChange={(e) => setTheme(e.target.value as any)}
              style={{ backgroundColor: 'transparent', color: 'white', border: 'none', textAlign: 'right', outline: 'none' }}
            >
              <option value="Dark">Dark Mode</option>
              <option value="Light">Light Mode</option>
            </select>
          </div>

          <div style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Expiry Notifications</span>
            <input 
              type="checkbox" 
              checked={notifications} 
              onChange={(e) => setNotifications(e.target.checked)}
              style={{ accentColor: '#2ECC71', width: '20px', height: '20px' }}
            />
          </div>

        </div>
      </section>

      {/* Sync & Cloud Section */}
      <section style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '14px', color: '#A0A0A0', textTransform: 'uppercase', marginBottom: '16px' }}>Cloud & Sync (Optional)</h2>
        
        <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '16px', padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontWeight: 'bold' }}>Enable Cloud Sync</span>
            <input 
              type="checkbox" 
              checked={syncEnabled} 
              onChange={(e) => setSyncEnabled(e.target.checked)}
              style={{ accentColor: '#2ECC71', width: '20px', height: '20px' }}
            />
          </div>
          <p style={{ fontSize: '12px', color: '#A0A0A0', margin: 0 }}>
            Sync your data securely to an EcoBite server or your own self-hosted instance. Requires an account.
          </p>
          
          {syncEnabled && (
            <button style={{ marginTop: '16px', width: '100%', padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: '#3498DB', color: 'white', fontWeight: 'bold', cursor: 'pointer' }}>
              Sign In / Create Account
            </button>
          )}
        </div>
      </section>

      {/* Data & Privacy Section (Danger Zone) */}
      <section>
        <h2 style={{ fontSize: '14px', color: '#A0A0A0', textTransform: 'uppercase', marginBottom: '16px' }}>Data & Privacy</h2>
        
        <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '16px', overflow: 'hidden' }}>
          
          <button 
            onClick={handleExportData}
            style={{ width: '100%', textAlign: 'left', padding: '16px', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.05)', backgroundColor: 'transparent', color: 'white', cursor: 'pointer' }}
          >
            Export My Data (JSON)
          </button>

          <button 
            onClick={handleDeleteData}
            style={{ width: '100%', textAlign: 'left', padding: '16px', border: 'none', backgroundColor: 'transparent', color: '#E74C3C', fontWeight: 'bold', cursor: 'pointer' }}
          >
            Delete Local Data & Logout
          </button>

        </div>
        <p style={{ fontSize: '10px', color: '#A0A0A0', textAlign: 'center', marginTop: '16px' }}>
          EcoBite v1.0.0 (Open Source)
        </p>
      </section>

    </div>
  );
};
