import React, { useState, useEffect } from 'react';
import { useAppData, PantryItem } from '../../hooks/useAppData';
import { predictCarbonFootprint } from '../../utils/aiModel';

export const MealLogging: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { pantryItems, addMealLog, updatePantryItem } = useAppData();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFood, setSelectedFood] = useState<PantryItem | null>(null);
  const [quantity, setQuantity] = useState<number | ''>('');
  const [unit, setUnit] = useState('grams');
  const [isSaved, setIsSaved] = useState(false);

  const filteredFoods = searchQuery.trim() === '' 
    ? pantryItems.slice(0, 5) // Show some suggestions by default
    : pantryItems.filter(food => food.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFood && quantity !== '') {
      const co2 = predictCarbonFootprint(selectedFood.name, selectedFood.category);
      const consumedKg = unit === 'grams' ? Number(quantity) / 1000 : 
                         unit === 'oz' ? Number(quantity) * 0.0283 : 
                         unit === 'lbs' ? Number(quantity) * 0.453 : 
                         unit === 'ml' ? Number(quantity) / 1000 :
                         Number(quantity);
      
      const carbonScore = consumedKg * co2;

      addMealLog({
        name: selectedFood.name,
        quantity: Number(quantity),
        unit: unit,
        carbonScore: carbonScore
      });

      // Attempt to deduct from pantry
      const remaining = Math.max(0, selectedFood.quantity - Number(quantity));
      updatePantryItem(selectedFood.id, { quantity: remaining });

      setIsSaved(true);
      setTimeout(() => {
        setIsSaved(false);
        setSelectedFood(null);
        setSearchQuery('');
        setQuantity('');
      }, 2000);
    }
  };

  return (
    <div style={{ padding: '24px', backgroundColor: '#121212', color: '#FFFFFF', minHeight: '100vh' }}>
      
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px' }}>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#FFFFFF', fontSize: '24px', cursor: 'pointer', marginRight: '16px' }}>←</button>
        <h1 style={{ fontSize: '20px', margin: 0 }}>Log a Meal</h1>
      </div>

      {!selectedFood ? (
        <div>
          <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', marginBottom: '8px', color: '#A0A0A0' }}>
            Search Food
          </label>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="e.g. Tofu, Beef, Apple..."
            style={{ width: '100%', padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white', marginBottom: '16px' }}
          />

          {filteredFoods.length > 0 && (
            <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '8px', overflow: 'hidden' }}>
              {filteredFoods.map(food => (
                <div 
                  key={food.id} 
                  onClick={() => setSelectedFood(food)}
                  style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}
                >
                  <div style={{ fontWeight: 'bold' }}>{food.name} <span style={{fontSize: '12px', fontWeight: 'normal', color: '#A0A0A0'}}>({food.quantity}{food.unit} available)</span></div>
                  <div style={{ fontSize: '12px', color: '#A0A0A0' }}>{food.category} • ~{predictCarbonFootprint(food.name, food.category)}kg CO₂e/kg</div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', padding: '16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '18px' }}>{selectedFood.name}</div>
              <div style={{ fontSize: '12px', color: '#A0A0A0' }}>{selectedFood.category}</div>
            </div>
            <button type="button" onClick={() => setSelectedFood(null)} style={{ background: 'none', border: 'none', color: '#3498DB', cursor: 'pointer' }}>Change</button>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', marginBottom: '8px', color: '#A0A0A0' }}>
              Quantity Consumed
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                placeholder="0"
                style={{ flex: 1, padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' }}
                required
                min="1"
              />
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                style={{ padding: '12px', borderRadius: '8px', border: 'none', backgroundColor: 'rgba(255,255,255,0.1)', color: 'white' }}
              >
                <option value="grams">grams</option>
                <option value="kg">kg</option>
                <option value="lbs">lbs</option>
                <option value="oz">oz</option>
              </select>
            </div>
          </div>

          <div style={{ backgroundColor: 'rgba(46, 204, 113, 0.1)', padding: '16px', borderRadius: '8px', marginTop: '8px' }}>
            <div style={{ fontSize: '14px', color: '#2ECC71', fontWeight: 'bold' }}>Estimated Carbon Footprint</div>
            <div style={{ fontSize: '24px', color: 'white', marginTop: '4px' }}>
              {quantity ? ((
                (unit === 'grams' ? Number(quantity) / 1000 : 
                 unit === 'oz' ? Number(quantity) * 0.0283 : 
                 unit === 'lbs' ? Number(quantity) * 0.453 : 
                 unit === 'ml' ? Number(quantity) / 1000 :
                 Number(quantity))
               ) * predictCarbonFootprint(selectedFood.name, selectedFood.category)).toFixed(2) : '0.00'} kg CO₂e
            </div>
          </div>

          <button
            type="submit"
            style={{ marginTop: '24px', backgroundColor: isSaved ? '#3498DB' : '#2ECC71', color: 'white', padding: '16px', borderRadius: '999px', border: 'none', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', transition: 'background-color 0.3s' }}
          >
            {isSaved ? 'Meal Logged!' : 'Save Meal'}
          </button>
        </form>
      )}

    </div>
  );
};
