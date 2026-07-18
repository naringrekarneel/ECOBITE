import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface PantryItem {
  id: string;
  name: string;
  category: string;
  expiryDate: string;
  quantity: number;
  unit: string;
}

export interface MealLog {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  carbonScore: number;
  date: string;
}

export interface WasteLog {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  reason: string;
  carbonScore?: number;
  date: string;
}

interface AppDataContextType {
  pantryItems: PantryItem[];
  addPantryItem: (item: Omit<PantryItem, 'id'>) => void;
  removePantryItem: (id: string) => void;
  updatePantryItem: (id: string, updates: Partial<PantryItem>) => void;
  
  mealLogs: MealLog[];
  addMealLog: (log: Omit<MealLog, 'id' | 'date'>) => void;
  
  wasteLogs: WasteLog[];
  addWasteLog: (log: Omit<WasteLog, 'id' | 'date'>) => void;
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

export const AppDataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [mealLogs, setMealLogs] = useState<MealLog[]>([]);
  const [wasteLogs, setWasteLogs] = useState<WasteLog[]>([]);

  // Load from local storage on mount
  useEffect(() => {
    const p = localStorage.getItem('ecobite_pantry');
    const m = localStorage.getItem('ecobite_meals');
    const w = localStorage.getItem('ecobite_waste');
    
    if (p) {
      const parsed = JSON.parse(p);
      // Demo injection: add expired and healthy items for testing if they aren't there
      if (!parsed.find((i: any) => i.name === 'Old Tomatoes (Demo)')) {
        // 5 Expired Items
        parsed.push({ id: 'demo-exp-1', name: 'Old Tomatoes (Demo)', category: 'Fridge', expiryDate: new Date(Date.now() - 86400000 * 3).toISOString(), quantity: 3, unit: 'item' });
        parsed.push({ id: 'demo-exp-2', name: 'Stale Bread (Demo)', category: 'Pantry', expiryDate: new Date(Date.now() - 86400000 * 5).toISOString(), quantity: 1, unit: 'item' });
        parsed.push({ id: 'demo-exp-3', name: 'Spoiled Milk (Demo)', category: 'Fridge', expiryDate: new Date(Date.now() - 86400000 * 2).toISOString(), quantity: 500, unit: 'ml' });
        parsed.push({ id: 'demo-exp-4', name: 'Rotten Spinach (Demo)', category: 'Fridge', expiryDate: new Date(Date.now() - 86400000 * 4).toISOString(), quantity: 200, unit: 'g' });
        parsed.push({ id: 'demo-exp-5', name: 'Moldy Cheese (Demo)', category: 'Fridge', expiryDate: new Date(Date.now() - 86400000 * 10).toISOString(), quantity: 100, unit: 'g' });
        
        // 5 Healthy Items
        parsed.push({ id: 'demo-fresh-1', name: 'Fresh Apples (Demo)', category: 'Fridge', expiryDate: new Date(Date.now() + 86400000 * 10).toISOString(), quantity: 5, unit: 'item' });
        parsed.push({ id: 'demo-fresh-2', name: 'Carrots (Demo)', category: 'Fridge', expiryDate: new Date(Date.now() + 86400000 * 7).toISOString(), quantity: 500, unit: 'g' });
        parsed.push({ id: 'demo-fresh-3', name: 'Basmati Rice (Demo)', category: 'Pantry', expiryDate: new Date(Date.now() + 86400000 * 100).toISOString(), quantity: 5000, unit: 'g' });
        parsed.push({ id: 'demo-fresh-4', name: 'Lentils (Demo)', category: 'Pantry', expiryDate: new Date(Date.now() + 86400000 * 150).toISOString(), quantity: 1000, unit: 'g' });
        parsed.push({ id: 'demo-fresh-5', name: 'Almond Milk (Demo)', category: 'Fridge', expiryDate: new Date(Date.now() + 86400000 * 5).toISOString(), quantity: 1000, unit: 'ml' });
      }
      setPantryItems(parsed);
    } else {
      // Mock some initial data so it's not empty
      setPantryItems([
        { id: '1', name: 'Organic Spinach', category: 'Fridge', expiryDate: new Date(Date.now() + 86400000).toISOString(), quantity: 180, unit: 'g' },
        { id: '2', name: 'Whole Milk', category: 'Fridge', expiryDate: new Date(Date.now() + 172800000).toISOString(), quantity: 950, unit: 'ml' },
        { id: 'demo-exp-1', name: 'Old Tomatoes (Demo)', category: 'Fridge', expiryDate: new Date(Date.now() - 86400000 * 3).toISOString(), quantity: 3, unit: 'item' },
        { id: 'demo-exp-2', name: 'Stale Bread (Demo)', category: 'Pantry', expiryDate: new Date(Date.now() - 86400000 * 5).toISOString(), quantity: 1, unit: 'item' },
      ]);
    }
    
    if (m) setMealLogs(JSON.parse(m));
    if (w) setWasteLogs(JSON.parse(w));
  }, []);

  // Save to local storage on change
  useEffect(() => { if(pantryItems.length > 0) localStorage.setItem('ecobite_pantry', JSON.stringify(pantryItems)); }, [pantryItems]);
  useEffect(() => { if(mealLogs.length > 0) localStorage.setItem('ecobite_meals', JSON.stringify(mealLogs)); }, [mealLogs]);
  useEffect(() => { if(wasteLogs.length > 0) localStorage.setItem('ecobite_waste', JSON.stringify(wasteLogs)); }, [wasteLogs]);

  const addPantryItem = (item: Omit<PantryItem, 'id'>) => {
    setPantryItems(prev => [...prev, { ...item, id: Date.now().toString() }]);
  };

  const removePantryItem = (id: string) => {
    setPantryItems(prev => prev.filter(i => i.id !== id));
  };

  const updatePantryItem = (id: string, updates: Partial<PantryItem>) => {
    setPantryItems(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const addMealLog = (log: Omit<MealLog, 'id' | 'date'>) => {
    setMealLogs(prev => [...prev, { ...log, id: Date.now().toString(), date: new Date().toISOString() }]);
  };

  const addWasteLog = (log: Omit<WasteLog, 'id' | 'date'>) => {
    setWasteLogs(prev => [...prev, { ...log, id: Date.now().toString(), date: new Date().toISOString() }]);
  };

  return React.createElement(
    AppDataContext.Provider,
    { value: { pantryItems, addPantryItem, removePantryItem, updatePantryItem, mealLogs, addMealLog, wasteLogs, addWasteLog } },
    children
  );
};

export function useAppData() {
  const context = useContext(AppDataContext);
  if (context === undefined) {
    throw new Error('useAppData must be used within an AppDataProvider');
  }
  return context;
}
