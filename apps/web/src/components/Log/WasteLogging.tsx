import React, { useState } from 'react';
import { useAppData } from '../../hooks/useAppData';

const wasteReasons = [
  { id: 'SPOILED', label: 'Spoiled / Expired' },
  { id: 'COOKED_TOO_MUCH', label: 'Cooked Too Much' },
  { id: 'TASTED_BAD', label: 'Tasted Bad' },
  { id: 'TRIMMINGS', label: 'Trimmings / Scraps' },
  { id: 'OTHER', label: 'Other' },
];

export const WasteLogging: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { pantryItems, addWasteLog, updatePantryItem } = useAppData();
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [quantity, setQuantity] = useState<number | ''>('');
  const [reason, setReason] = useState<string>('');
  const [isSaved, setIsSaved] = useState(false);

  const selectedItem = pantryItems.find(item => item.id === selectedItemId);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItemId && selectedItem && quantity !== '' && reason) {
      addWasteLog({
        name: selectedItem.name,
        quantity: Number(quantity),
        unit: selectedItem.unit,
        reason: reason
      });

      const remaining = Math.max(0, selectedItem.quantity - Number(quantity));
      updatePantryItem(selectedItem.id, { quantity: remaining });

      setIsSaved(true);
      setTimeout(() => {
        setIsSaved(false);
        setSelectedItemId('');
        setQuantity('');
        setReason('');
      }, 2000);
    }
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#121212', color: '#FFFFFF', minHeight: '100vh' }}>
      
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px' }}>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#FFFFFF', fontSize: '24px', cursor: 'pointer', marginRight: '16px' }}>←</button>
        <h1 style={{ fontSize: '20px', margin: 0, color: '#E74C3C' }}>Log Waste</h1>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Step 1: Select Item */}
        <div>
          <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', marginBottom: '8px', color: '#A0A0A0' }}>
            Which item are you throwing away?
          </label>
          <select
            value={selectedItemId}
            onChange={(e) => setSelectedItemId(e.target.value)}
            style={{ width: '100%', padding: '16px', borderRadius: '12px', border: 'none', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' }}
            required
          >
            <option value="" disabled>Select from pantry...</option>
            {pantryItems.length === 0 && <option disabled>Your pantry is empty</option>}
            {pantryItems.map(item => {
              const msDiff = new Date(item.expiryDate).getTime() - Date.now();
              const days = Math.ceil(msDiff / (1000 * 60 * 60 * 24));
              return (
                <option key={item.id} value={item.id}>
                  {item.name} {days < 0 ? '(Expired)' : ''}
                </option>
              );
            })}
          </select>
        </div>

        {/* Step 2: Quantity (Only show if item is selected) */}
        {selectedItem && (
          <div>
            <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', marginBottom: '8px', color: '#A0A0A0' }}>
              How much? (Available: {selectedItem.quantity} {selectedItem.unit})
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                placeholder="0"
                max={selectedItem.quantity}
                min="1"
                required
                style={{ flex: 1, padding: '16px', borderRadius: '12px', border: 'none', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' }}
              />
              <span style={{ color: '#A0A0A0' }}>{selectedItem.unit}</span>
            </div>
            <button 
              type="button" 
              onClick={() => setQuantity(selectedItem.quantity)}
              style={{ background: 'none', border: 'none', color: '#3498DB', cursor: 'pointer', marginTop: '8px', padding: 0 }}
            >
              Throw away all
            </button>
          </div>
        )}

        {/* Step 3: Reason */}
        {quantity !== '' && (
          <div>
            <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', marginBottom: '12px', color: '#A0A0A0' }}>
              Reason for waste
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {wasteReasons.map(r => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setReason(r.id)}
                  style={{
                    backgroundColor: reason === r.id ? '#E74C3C' : 'rgba(255,255,255,0.1)',
                    color: 'white',
                    border: 'none',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    fontWeight: reason === r.id ? 'bold' : 'normal'
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!selectedItemId || quantity === '' || !reason}
          style={{
            marginTop: '16px',
            backgroundColor: isSaved ? '#3498DB' : '#E74C3C',
            color: 'white',
            padding: '16px',
            borderRadius: '999px',
            border: 'none',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: (!selectedItemId || quantity === '' || !reason) ? 'not-allowed' : 'pointer',
            opacity: (!selectedItemId || quantity === '' || !reason) ? 0.5 : 1,
            transition: 'all 0.3s'
          }}
        >
          {isSaved ? 'Waste Logged' : 'Log Waste'}
        </button>
      </form>
    </div>
  );
};
