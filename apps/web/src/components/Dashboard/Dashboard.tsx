import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useAppData } from '../../hooks/useAppData';
import { predictCarbonFootprint, predictSustainabilityScore } from '../../utils/aiModel';

export const Dashboard: React.FC<{ onLogMeal: (itemName: string) => void }> = ({ onLogMeal }) => {
  const { user } = useAuth();
  const { mealLogs, wasteLogs, pantryItems, removePantryItem, addMealLog, addWasteLog } = useAppData();
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  // Calculate actual carbon footprint
  const totalCarbon = 
    mealLogs.reduce((acc, log) => acc + log.carbonScore, 0) + 
    wasteLogs.reduce((acc, log) => acc + (log.carbonScore || 0), 0);
  const totalWaste = wasteLogs.reduce((acc, log) => acc + log.quantity, 0);

  // AI Calibrated Sustainability Score
  const sustainabilityScore = predictSustainabilityScore(mealLogs, wasteLogs);

  // Dynamic expiring items
  const now = Date.now();
  const eatableCount = pantryItems.filter(item => new Date(item.expiryDate).getTime() > now).length;
  const expiredCount = pantryItems.filter(item => new Date(item.expiryDate).getTime() <= now).length;
  const sortedPantry = [...pantryItems].sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());
  const expiringItems = sortedPantry.slice(0, 5).map(item => {
    const msDiff = new Date(item.expiryDate).getTime() - now;
    const daysLeft = Math.ceil(msDiff / (1000 * 60 * 60 * 24));
    
    // Assign mock image based on category if we don't have real images
    const img = item.name.toLowerCase().includes('milk') ? 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=300&q=80' :
                item.name.toLowerCase().includes('spinach') ? 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=300&q=80' :
                'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=300&q=80';

    return { ...item, daysLeft, img };
  });

  return (
    <div style={{ padding: '24px', minHeight: '100vh', paddingBottom: '120px' }}>
      
      {/* Top Bar */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 3C8.5 3 6 5.5 6 9C6 13.5 12 21 12 21C12 21 18 13.5 18 9C18 5.5 15.5 3 12 3Z" stroke="#2ECC71" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 3V21" stroke="#2ECC71" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 12C9 12 7.5 10.5 7.5 9" stroke="#2ECC71" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 12C15 12 16.5 10.5 16.5 9" stroke="#2ECC71" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span style={{ fontSize: '20px', fontWeight: '600' }}>EcoBite</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(255,255,255,0.05)', padding: '4px 12px 4px 4px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#2ECC71', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'black' }}>
            {user?.name?.[0]?.toUpperCase() || 'E'}
          </div>
          <span style={{ fontSize: '14px', marginRight: '4px' }}>{user?.name || 'User'}</span>
        </div>
      </header>

      {/* Greeting */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', margin: '0 0 4px 0' }}>Hi {user?.name?.split(' ')[0] || 'There'}, welcome back!</h1>
        <p style={{ color: '#A0A0A0', margin: 0, fontSize: '16px' }}>Dashboard</p>
      </div>

      {/* Hero Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        
        {/* Score Card */}
        <div style={{ background: 'linear-gradient(145deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.02) 100%)', borderRadius: '20px', padding: '20px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)' }}>
          <h2 style={{ fontSize: '14px', margin: '0 0 16px 0', fontWeight: '600' }}>Your Sustainability Score</h2>
          <div style={{ position: 'relative', width: '120px', height: '120px', margin: '0 auto 16px' }}>
            <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', filter: 'drop-shadow(0 0 8px rgba(46, 204, 113, 0.4))' }}>
              <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4"/>
              <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#2ECC71" strokeWidth="4" strokeDasharray={`${sustainabilityScore}, 100`} strokeLinecap="round"/>
            </svg>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
              <div style={{ fontSize: '32px', fontWeight: 'bold', lineHeight: '1' }}>{sustainabilityScore}</div>
              <div style={{ fontSize: '10px', color: '#A0A0A0' }}>{sustainabilityScore > 70 ? 'excellent' : 'good'}</div>
            </div>
          </div>
          <div style={{ fontSize: '12px', color: '#A0A0A0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}><span>Carbon:</span> <span style={{ color: 'white' }}>{totalCarbon.toFixed(1)}kg CO₂e</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Waste:</span> <span style={{ color: 'white' }}>{totalWaste}g</span></div>
          </div>
        </div>

        {/* Pantry Health Card */}
        <div style={{ background: 'linear-gradient(145deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.02) 100%)', borderRadius: '20px', padding: '20px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: '14px', margin: 0, fontWeight: '600' }}>Pantry Health</h2>
          
          <div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(46, 204, 113, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                🥗
              </div>
              <div>
                <div style={{ fontSize: '12px', color: '#A0A0A0' }}>Eatable Food</div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#2ECC71' }}>{eatableCount} <span style={{ fontSize: '12px', fontWeight: 'normal', color: '#A0A0A0' }}>items</span></div>
              </div>
            </div>
          </div>

          <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)', width: '100%' }}></div>

          <div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(231, 76, 60, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                🥀
              </div>
              <div>
                <div style={{ fontSize: '12px', color: '#A0A0A0' }}>Expired Food</div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#E74C3C' }}>{expiredCount} <span style={{ fontSize: '12px', fontWeight: 'normal', color: '#A0A0A0' }}>items</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Impact Summary */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>Impact Summary</h2>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ flex: 1, background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ fontSize: '10px', color: '#A0A0A0', marginBottom: '4px' }}>Weekly Reduction</div>
            <div style={{ color: '#2ECC71', fontSize: '18px', fontWeight: 'bold' }}>+14%</div>
          </div>
          <div style={{ flex: 1, background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ fontSize: '10px', color: '#A0A0A0', marginBottom: '4px' }}>Food Saved</div>
            <div style={{ color: '#2ECC71', fontSize: '18px', fontWeight: 'bold' }}>2.1 kg</div>
          </div>
          <div style={{ flex: 1, background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ fontSize: '10px', color: '#A0A0A0', marginBottom: '4px' }}>CO₂ Prevented</div>
            <div style={{ color: '#2ECC71', fontSize: '18px', fontWeight: 'bold' }}>3.8 kg</div>
          </div>
        </div>
      </div>

      {/* Expiring Soon */}
      <div>
        <h2 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>Expiring Soon</h2>
        {expiringItems.length === 0 ? (
          <p style={{ color: '#A0A0A0', fontSize: '14px' }}>Nothing expiring soon! Great job managing your pantry.</p>
        ) : (
          <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '16px', margin: '0 -24px', paddingLeft: '24px', paddingRight: '24px' }}>
            {expiringItems.map((item, index) => (
              <div 
                key={item.id} 
                onClick={() => setSelectedItem(item)}
                style={{ display: 'flex', flexDirection: 'column', minWidth: '140px', background: 'linear-gradient(145deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)', borderRadius: '16px', padding: '12px', border: '1px solid rgba(255,255,255,0.1)', position: 'relative', cursor: 'pointer', transition: 'transform 0.2s', ...({ ':hover': { transform: 'scale(1.02)' } } as any) }}
              >
                <div style={{ position: 'absolute', top: '12px', left: '12px', fontSize: '12px', fontWeight: 'bold', zIndex: 10 }}>{index + 1}.</div>
                <div style={{ width: '100%', height: '80px', borderRadius: '8px', marginBottom: '12px', backgroundColor: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px' }}>
                  {item.category === 'Fridge' ? '🥦' : item.category === 'Freezer' ? '🧊' : '🥫'}
                </div>
                <h3 style={{ fontSize: '14px', margin: '0 0 2px 0', fontWeight: '600' }}>{item.name}</h3>
                <p style={{ fontSize: '10px', color: '#A0A0A0', margin: '0 0 8px 0' }}>{item.category}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '12px', fontSize: '10px' }}>
                  <span style={{ color: item.daysLeft <= 2 ? '#E74C3C' : '#F39C12', fontWeight: 'bold' }}>Exp: {item.daysLeft} {item.daysLeft === 1 ? 'Day' : 'Days'}</span>
                  <span style={{ color: '#A0A0A0' }}>{item.quantity}{item.unit}</span>
                </div>
                <button onClick={(e) => { 
                  e.stopPropagation(); 
                  const co2 = predictCarbonFootprint(item.name, item.category);
                  const consumedKg = (item.unit === 'g' || item.unit === 'ml') ? item.quantity / 1000 : item.quantity;
                  addMealLog({
                    name: item.name,
                    quantity: item.quantity,
                    unit: item.unit,
                    carbonScore: Number((consumedKg * co2).toFixed(2))
                  });
                  removePantryItem(item.id);
                }} style={{ marginTop: 'auto', width: '100%', padding: '8px', background: 'rgba(46, 204, 113, 0.2)', color: 'white', border: '1px solid rgba(46, 204, 113, 0.5)', borderRadius: '8px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>
                  Consume
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedItem && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', animation: 'fadeIn 0.2s ease' }} onClick={() => setSelectedItem(null)}>
          <div style={{ backgroundColor: '#1A1A1A', width: '100%', maxWidth: '400px', padding: '32px', borderRadius: '24px', borderTop: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', position: 'relative' }} onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setSelectedItem(null)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: '#A0A0A0', fontSize: '24px', cursor: 'pointer' }}>×</button>
            <div style={{ fontSize: '48px', textAlign: 'center', marginBottom: '16px' }}>
              {selectedItem.category === 'Fridge' ? '🥦' : selectedItem.category === 'Freezer' ? '🧊' : '🥫'}
            </div>
            <h2 style={{ fontSize: '24px', textAlign: 'center', margin: '0 0 8px 0', fontWeight: 'bold' }}>{selectedItem.name}</h2>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '24px' }}>
              <span style={{ padding: '4px 12px', borderRadius: '999px', backgroundColor: 'rgba(255,255,255,0.1)', fontSize: '12px' }}>{selectedItem.category}</span>
              <span style={{ padding: '4px 12px', borderRadius: '999px', backgroundColor: 'rgba(255,255,255,0.1)', fontSize: '12px' }}>{selectedItem.quantity} {selectedItem.unit}</span>
            </div>
            
            <div style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '16px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ color: '#A0A0A0' }}>Days Left</span>
                <span style={{ fontWeight: 'bold', color: selectedItem.daysLeft <= 2 ? '#E74C3C' : '#2ECC71' }}>{selectedItem.daysLeft} Days</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ color: '#A0A0A0' }}>Expiration Date</span>
                <span style={{ fontWeight: 'bold' }}>{new Date(selectedItem.expiryDate).toLocaleDateString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#A0A0A0' }}>Est. Carbon</span>
                <span style={{ fontWeight: 'bold', color: '#3498DB' }}>~{predictCarbonFootprint(selectedItem.name, selectedItem.category)} kg CO₂e</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <button 
                onClick={() => { 
                  const co2 = predictCarbonFootprint(selectedItem.name, selectedItem.category);
                  const consumedKg = (selectedItem.unit === 'g' || selectedItem.unit === 'ml') ? selectedItem.quantity / 1000 : selectedItem.quantity;
                  addMealLog({
                    name: selectedItem.name,
                    quantity: selectedItem.quantity,
                    unit: selectedItem.unit,
                    carbonScore: Number((consumedKg * co2).toFixed(2))
                  });
                  removePantryItem(selectedItem.id);
                  setSelectedItem(null); 
                }} 
                style={{ flex: 1, padding: '16px', borderRadius: '12px', border: 'none', backgroundColor: '#2ECC71', color: 'black', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(46,204,113,0.3)' }}
              >
                ✓ Consumed
              </button>
              <button 
                onClick={() => {
                  const co2 = predictCarbonFootprint(selectedItem.name, selectedItem.category);
                  const consumedKg = (selectedItem.unit === 'g' || selectedItem.unit === 'ml') ? selectedItem.quantity / 1000 : selectedItem.quantity;
                  const wasteGrams = (selectedItem.unit === 'g' || selectedItem.unit === 'ml') ? selectedItem.quantity : selectedItem.quantity * 150;
                  
                  // When throwing away food, the carbon penalty is even higher! (1.5x)
                  // Because the food was produced, transported, and then rotted in a landfill.
                  const wasteCarbon = Number((consumedKg * co2 * 1.5).toFixed(2));

                  addWasteLog({
                    name: selectedItem.name,
                    quantity: wasteGrams,
                    unit: 'g',
                    reason: new Date(selectedItem.expiryDate).getTime() < Date.now() ? 'Expired' : 'Disposed',
                    carbonScore: wasteCarbon
                  });
                  removePantryItem(selectedItem.id);
                  setSelectedItem(null);
                }} 
                style={{ flex: 1, padding: '16px', borderRadius: '12px', border: '1px solid #E74C3C', backgroundColor: 'rgba(231,76,60,0.1)', color: '#E74C3C', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer' }}
              >
                🗑️ Throw Away
              </button>
            </div>
            
            <button onClick={() => setSelectedItem(null)} style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'transparent', color: 'white', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer' }}>
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

