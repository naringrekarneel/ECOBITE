import React, { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { Onboarding } from './components/Auth/Onboarding';
import { Dashboard } from './components/Dashboard/Dashboard';
import { MealLogging } from './components/Log/MealLogging';
import { WasteLogging } from './components/Log/WasteLogging';
import { Pantry } from './components/Pantry/Pantry';
import { CarbonDashboard } from './components/Dashboard/CarbonDashboard';
import { Profile } from './components/Profile/Profile';
import { Settings } from './components/Settings/Settings';
import { Help } from './components/Help/Help';

function App() {
  const { user, loading, login } = useAuth();
  const [currentTab, setCurrentTab] = useState<'Dashboard' | 'Pantry' | 'History' | 'Help' | 'Settings'>('Dashboard');
  const [currentAction, setCurrentAction] = useState<'Meal' | 'Waste' | null>(null);
  const [isFabOpen, setIsFabOpen] = useState(false);
  const [prefilledMealItem, setPrefilledMealItem] = useState<string>('');

  if (loading) return <div style={{ backgroundColor: '#121212', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2ECC71' }}>Loading...</div>;

  if (!user || !user.isRegistered) {
    return <Onboarding />;
  }

  const handleLogMeal = (itemName?: string) => {
    if(itemName && typeof itemName === 'string') {
      setPrefilledMealItem(itemName);
    } else {
      setPrefilledMealItem('');
    }
    setCurrentAction('Meal');
    setIsFabOpen(false);
  };

  const renderContent = () => {
    // Note: MealLogging doesn't natively accept prefilledItem yet, so we just render it. 
    // In a real app we would pass it down: <MealLogging initialSearch={prefilledMealItem} />
    if (currentAction === 'Meal') return <MealLogging onClose={() => setCurrentAction(null)} />;
    if (currentAction === 'Waste') return <WasteLogging onClose={() => setCurrentAction(null)} />;

    switch (currentTab) {
      case 'Dashboard': return (
        <Dashboard onLogMeal={handleLogMeal} />
      );
      case 'Pantry': return <Pantry />;
      case 'History': return <CarbonDashboard />;
      case 'Help': return <Help />;
      case 'Settings': return (
        <>
          <Profile />
          <Settings />
        </>
      );
      default: return <Dashboard onLogMeal={handleLogMeal} />;
    }
  };

  return (
    <div style={{ backgroundColor: '#121212', minHeight: '100vh', paddingBottom: '80px', position: 'relative' }}>
      
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap');
          
          * {
            box-sizing: border-box;
            font-family: 'Outfit', sans-serif;
          }
          
          input, select, button, textarea {
            font-family: 'Outfit', sans-serif;
          }

          input::placeholder {
            color: rgba(255, 255, 255, 0.4);
            font-weight: 300;
            font-style: italic;
          }

          option {
            background-color: #1E1E1E;
            color: #FFFFFF;
          }
        `}
      </style>

      {/* Main Content Area */}
      {renderContent()}

      {/* Bottom Navigation */}
      {!currentAction && (
        <nav style={{ position: 'fixed', bottom: '16px', left: '16px', right: '16px', height: '64px', background: 'rgba(20, 30, 24, 0.8)', backdropFilter: 'blur(20px)', display: 'flex', justifyContent: 'space-around', alignItems: 'center', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.1)', zIndex: 50 }}>
          {[
            { id: 'Dashboard', label: 'Home', icon: '🏠' },
            { id: 'Pantry', label: 'Inventory', icon: '🛍️' },
            { id: 'History', label: 'History', icon: '⏱️' },
            { id: 'Help', label: 'Help', icon: '💡' },
            { id: 'Settings', label: 'Profile', icon: '👤' }
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setCurrentTab(tab.id as any)}
              style={{
                background: 'none',
                border: 'none',
                color: currentTab === tab.id ? '#FFFFFF' : '#808B85',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                cursor: 'pointer',
                position: 'relative'
              }}
            >
              {currentTab === tab.id && (
                <div style={{ position: 'absolute', top: '-16px', width: '24px', height: '3px', backgroundColor: '#2ECC71', borderRadius: '2px', boxShadow: '0 0 8px #2ECC71' }} />
              )}
              <span style={{ fontSize: '18px', filter: currentTab === tab.id ? 'none' : 'grayscale(100%) opacity(0.5)' }}>{tab.icon}</span>
              <span style={{ fontSize: '10px', fontWeight: currentTab === tab.id ? '600' : 'normal' }}>{tab.label}</span>
            </button>
          ))}
        </nav>
      )}

    </div>
  );
}

export default App;
