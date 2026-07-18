import React, { useState, useEffect } from 'react';
import { useAppData } from '../../hooks/useAppData';
import { predictCategory, predictShelfLife, predictCarbonFootprint } from '../../utils/aiModel';

export const Pantry: React.FC = () => {
  const { pantryItems: items, addPantryItem, removePantryItem, updatePantryItem, addMealLog, addWasteLog } = useAppData();
  const [filter, setFilter] = useState<'All' | 'Fridge' | 'Freezer' | 'Pantry'>('All');
  const [isAdding, setIsAdding] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('Fridge');
  const [newItemQuantity, setNewItemQuantity] = useState(1);
  const [newItemUnit, setNewItemUnit] = useState('item');
  const [predictedDays, setPredictedDays] = useState<number | null>(null);
  const [customExpiryDate, setCustomExpiryDate] = useState<string>('');

  // AI Auto-Predictor (Category)
  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmedName = newItemName.trim();
      if (trimmedName.length > 2) {
        const cat = predictCategory(trimmedName);
        if (cat !== null) {
          setNewItemCategory(cat);
        }
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [newItemName]); // Only run when name changes!

  // AI Auto-Predictor (Shelf Life)
  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmedName = newItemName.trim();
      if (trimmedName.length > 2) {
        // Calculate days based on current name and category
        const days = predictShelfLife(trimmedName, newItemCategory);
        setPredictedDays(days);
      } else {
        setPredictedDays(null);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [newItemName, newItemCategory]); // Run when name OR category changes

  const filteredItems = items.filter(item => filter === 'All' || item.category === filter);

  const getExpiryBadge = (dateString: string) => {
    const msDiff = new Date(dateString).getTime() - Date.now();
    const days = Math.ceil(msDiff / (1000 * 60 * 60 * 24));
    
    if (days < 0) return <span style={{ backgroundColor: '#E74C3C', color: 'white', padding: '4px 8px', borderRadius: '999px', fontSize: '10px', fontWeight: 'bold' }}>Expired</span>;
    if (days <= 3) return <span style={{ backgroundColor: '#F39C12', color: 'white', padding: '4px 8px', borderRadius: '999px', fontSize: '10px', fontWeight: 'bold' }}>Soon</span>;
    return <span style={{ backgroundColor: '#2ECC71', color: 'white', padding: '4px 8px', borderRadius: '999px', fontSize: '10px', fontWeight: 'bold' }}>Good</span>;
  };

  const getDaysLeftText = (dateString: string) => {
    const msDiff = new Date(dateString).getTime() - Date.now();
    const days = Math.ceil(msDiff / (1000 * 60 * 60 * 24));
    return days < 0 ? `${Math.abs(days)}d ago` : `${days}d left`;
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItemName.trim()) {
      const days = predictedDays || 14;
      const finalExpiry = customExpiryDate ? new Date(customExpiryDate).toISOString() : new Date(Date.now() + days * 86400000).toISOString();
      
      if (editingItemId) {
        updatePantryItem(editingItemId, {
          name: newItemName,
          category: newItemCategory,
          quantity: Number(newItemQuantity),
          unit: newItemUnit,
          expiryDate: finalExpiry
        });
      } else {
        addPantryItem({
          name: newItemName,
          category: newItemCategory,
          quantity: Number(newItemQuantity),
          unit: newItemUnit,
          expiryDate: finalExpiry,
        });
      }

      setNewItemName('');
      setNewItemQuantity(1);
      setPredictedDays(null);
      setCustomExpiryDate('');
      setEditingItemId(null);
      setIsAdding(false);
    }
  };

  const openAddModal = () => {
    setEditingItemId(null);
    setNewItemName('');
    setNewItemQuantity(1);
    setPredictedDays(null);
    setCustomExpiryDate('');
    setIsAdding(true);
  };

  const openEditModal = (item: any) => {
    setEditingItemId(item.id);
    setNewItemName(item.name);
    setNewItemCategory(item.category);
    setNewItemQuantity(item.quantity);
    setNewItemUnit(item.unit);
    // Convert ISO to YYYY-MM-DD for date input
    setCustomExpiryDate(item.expiryDate.split('T')[0]);
    setIsAdding(true);
    setSelectedItem(null);
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#121212', color: '#FFFFFF', minHeight: '100vh', paddingBottom: '80px', position: 'relative' }}>
      
      {/* Header */}
      <header style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', margin: '0 0 16px 0' }}>My Inventory</h1>
        
        {/* Filters */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
          {['All', 'Fridge', 'Pantry'].map(f => (
            <button 
              key={f}
              onClick={() => setFilter(f as any)}
              style={{
                backgroundColor: filter === f ? '#2ECC71' : 'rgba(255,255,255,0.1)',
                color: filter === f ? '#121212' : 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '999px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </header>

      {/* Item List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {filteredItems.length === 0 ? (
          <div style={{ textAlign: 'center', marginTop: '40px', color: '#A0A0A0' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🥑</div>
            <p>Your {filter.toLowerCase()} is empty.</p>
          </div>
        ) : (
          filteredItems.map(item => (
            <div 
              key={item.id} 
              onClick={() => setSelectedItem(item)}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '12px', cursor: 'pointer', transition: 'background-color 0.2s', ...({ ':hover': { backgroundColor: 'rgba(255,255,255,0.08)' } } as any) }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ fontSize: '24px' }}>
                  {item.category === 'Fridge' ? '🥦' : item.category === 'Freezer' ? '🧊' : '🥫'}
                </div>
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '16px' }}>{item.name}</div>
                  <div style={{ fontSize: '12px', color: '#A0A0A0', marginTop: '4px' }}>{item.quantity} {item.unit}</div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                {getExpiryBadge(item.expiryDate)}
                <span style={{ fontSize: '12px', color: '#A0A0A0' }}>
                  {getDaysLeftText(item.expiryDate)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Floating Action Button */}
      <button 
        onClick={openAddModal}
        style={{
          position: 'fixed',
          bottom: '100px',
          right: '24px',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          backgroundColor: '#3498DB',
          color: 'white',
          border: 'none',
          fontSize: '32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
          cursor: 'pointer',
          zIndex: 10
        }}
      >
        +
      </button>

      {/* Quick Add Modal (Bottom Sheet Mock) */}
      {isAdding && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'flex-end', animation: 'fadeIn 0.2s ease' }}>
          <div style={{ backgroundColor: '#1A1A1A', width: '100%', padding: '24px', paddingBottom: '48px', borderTopLeftRadius: '24px', borderTopRightRadius: '24px', borderTop: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 -10px 40px rgba(0,0,0,0.5)' }}>
            <div style={{ width: '40px', height: '4px', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '2px', margin: '0 auto 24px' }} />
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ margin: 0, fontSize: '20px' }}>{editingItemId ? 'Edit Item' : 'Add to Pantry'}</h2>
              <button onClick={() => setIsAdding(false)} style={{ background: 'none', border: 'none', color: '#A0A0A0', fontSize: '24px', cursor: 'pointer' }}>×</button>
            </div>
            
            <form onSubmit={handleAddItem}>
              <div style={{ marginBottom: '16px' }}>
                <input
                  type="text"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="Food item name..."
                  style={{ width: '100%', padding: '16px', borderRadius: '12px', border: 'none', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' }}
                  autoFocus
                  required
                />
                
                {predictedDays && (
                  <div style={{ marginTop: '8px', padding: '8px 12px', backgroundColor: 'rgba(46, 204, 113, 0.15)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px' }}>✨</span>
                    <span style={{ fontSize: '12px', color: '#2ECC71', fontWeight: 'bold' }}>
                      AI Predicted: {newItemCategory} • {predictedDays} Days Shelf Life • ~{predictCarbonFootprint(newItemName)}kg CO₂e
                    </span>
                  </div>
                )}
              </div>
              
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                <input
                  type="number"
                  value={newItemQuantity}
                  onChange={(e) => setNewItemQuantity(Number(e.target.value))}
                  placeholder="Qty"
                  style={{ flex: 1, minWidth: 0, padding: '16px', borderRadius: '12px', border: 'none', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' }}
                  required
                  min="1"
                />
                <select
                  value={newItemUnit}
                  onChange={(e) => setNewItemUnit(e.target.value)}
                  style={{ flex: 1, minWidth: 0, padding: '16px', borderRadius: '12px', border: 'none', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' }}
                >
                  <option value="item">item(s)</option>
                  <option value="g">grams</option>
                  <option value="kg">kg</option>
                  <option value="ml">ml</option>
                </select>
                <select
                  value={newItemCategory}
                  onChange={(e) => setNewItemCategory(e.target.value)}
                  style={{ flex: 1, minWidth: 0, padding: '16px', borderRadius: '12px', border: 'none', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' }}
                >
                  <option value="Fridge">Fridge</option>
                  <option value="Pantry">Pantry</option>
                </select>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#A0A0A0', marginBottom: '8px' }}>Expiry Date (Optional Override)</label>
                <input
                  type="date"
                  value={customExpiryDate}
                  onChange={(e) => setCustomExpiryDate(e.target.value)}
                  style={{ width: '100%', padding: '16px', borderRadius: '12px', border: 'none', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' }}
                />
              </div>

              <button 
                type="submit"
                style={{ width: '100%', padding: '16px', borderRadius: '12px', border: 'none', backgroundColor: '#2ECC71', color: 'white', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer' }}
              >
                {editingItemId ? 'Save Changes' : 'Add Item'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Item Details Modal */}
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
                <span style={{ color: '#A0A0A0' }}>Expiration Date</span>
                <span style={{ fontWeight: 'bold' }}>{new Date(selectedItem.expiryDate).toLocaleDateString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ color: '#A0A0A0' }}>Status</span>
                <span>{getExpiryBadge(selectedItem.expiryDate)}</span>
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
                onClick={() => openEditModal(selectedItem)}
                style={{ flex: 1, padding: '16px', borderRadius: '12px', border: '1px solid #3498DB', backgroundColor: 'rgba(52, 152, 219, 0.1)', color: '#3498DB', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer' }}
              >
                ✏️ Edit
              </button>
            </div>
            
            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <button 
                onClick={() => {
                  const co2 = predictCarbonFootprint(selectedItem.name, selectedItem.category);
                  const consumedKg = (selectedItem.unit === 'g' || selectedItem.unit === 'ml') ? selectedItem.quantity / 1000 : selectedItem.quantity;
                  const wasteGrams = (selectedItem.unit === 'g' || selectedItem.unit === 'ml') ? selectedItem.quantity : selectedItem.quantity * 150;
                  
                  // When throwing away food, the carbon penalty is even higher! (1.5x)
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
                style={{ flex: 2, padding: '16px', borderRadius: '12px', border: '1px solid #E74C3C', backgroundColor: 'rgba(231,76,60,0.1)', color: '#E74C3C', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer' }}
              >
                🗑️ Throw Away
              </button>
              <button 
                onClick={() => {
                  // Direct delete without logging waste (Mistake)
                  removePantryItem(selectedItem.id);
                  setSelectedItem(null);
                }} 
                style={{ flex: 1, padding: '16px', borderRadius: '12px', border: 'none', backgroundColor: 'rgba(255,255,255,0.05)', color: '#A0A0A0', fontSize: '12px', cursor: 'pointer' }}
              >
                Delete (Mistake)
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
