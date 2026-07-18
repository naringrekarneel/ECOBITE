/**
 * EcoBite AI Prediction Engine
 * A heuristic NLP classifier that acts as a localized Machine Learning model
 * for predicting Food Shelf Life, Category, and Carbon Footprint.
 */

// Comprehensive Dictionaries for Raw Foods
const DICT = {
  MEAT: ['mutton', 'lamb', 'goat', 'beef', 'pork', 'steak', 'meat'],
  POULTRY: ['chicken', 'murgh', 'turkey', 'duck', 'poultry'],
  SEAFOOD: ['fish', 'prawn', 'shrimp', 'crab', 'seafood', 'salmon', 'tuna', 'squid'],
  DAIRY: ['milk', 'dudh', 'cheese', 'paneer', 'curd', 'yogurt', 'dahi', 'butter', 'ghee', 'cream'],
  EGG: ['egg', 'anda'],
  GRAINS: ['rice', 'chawal', 'wheat', 'atta', 'oats', 'quinoa', 'flour', 'bread', 'roti', 'chapati', 'paratha', 'naan', 'pasta', 'noodle', 'corn'],
  LEGUMES: ['dal', 'lentil', 'moong', 'masoor', 'chana', 'rajma', 'chole', 'beans', 'soy', 'soya', 'tofu', 'chickpea'],
  VEGETABLES: ['potato', 'aloo', 'onion', 'pyaaz', 'tomato', 'tamatar', 'spinach', 'palak', 'saag', 'cauliflower', 'gobi', 'cabbage', 'carrot', 'gajar', 'broccoli', 'garlic', 'ginger', 'pepper', 'capsicum', 'mushroom', 'peas', 'matar', 'cucumber', 'eggplant', 'brinjal', 'baingan', 'lettuce', 'celery', 'zucchini', 'pumpkin', 'radish', 'turnip', 'beetroot', 'okra', 'bhindi', 'veg'],
  FRUITS: ['apple', 'banana', 'orange', 'mango', 'grape', 'berry', 'melon', 'lemon', 'lime', 'papaya', 'pineapple', 'kiwi', 'peach', 'plum', 'pear', 'cherry', 'fruit', 'avocado'],
  SPICES_OILS: ['oil', 'tel', 'masala', 'spice', 'salt', 'pepper', 'turmeric', 'haldi', 'cumin', 'jeera', 'coriander', 'dhaniya', 'mustard', 'cinnamon', 'clove', 'cardamom', 'sugar', 'honey'],
  NUTS_SEEDS: ['almond', 'badam', 'walnut', 'cashew', 'kaju', 'peanut', 'mungfali', 'pistachio', 'pista', 'seed', 'chia', 'flax']
};

// Helper function to match input against dictionaries
const matchCategory = (name: string) => {
  const n = name.toLowerCase();
  for (const [category, keywords] of Object.entries(DICT)) {
    if (keywords.some(kw => n.includes(kw))) {
      return category;
    }
  }
  return 'UNKNOWN';
};

// 1. Carbon Footprint Predictor (kg CO₂e per kg)
export const predictCarbonFootprint = (name: string, category?: string): number => {
  const match = matchCategory(name);
  let co2 = 1.5; // Default for UNKNOWN raw foods

  switch (match) {
    case 'MEAT': co2 = 24.0; break;
    case 'POULTRY': co2 = 6.9; break;
    case 'SEAFOOD': co2 = 5.0; break;
    case 'DAIRY': 
      const n = name.toLowerCase();
      if (n.includes('ghee') || n.includes('butter')) co2 = 9.0;
      else if (n.includes('paneer') || n.includes('cheese')) co2 = 5.5;
      else if (n.includes('milk') || n.includes('dudh')) co2 = 3.2;
      else co2 = 2.5; // Curd/Yogurt
      break;
    case 'EGG': co2 = 4.8; break;
    case 'GRAINS': co2 = 1.5; break; // Rice is ~4, Wheat ~1.2. Average 1.5
    case 'LEGUMES': co2 = 0.9; break;
    case 'VEGETABLES': co2 = 0.4; break;
    case 'FRUITS': co2 = 0.4; break;
    case 'SPICES_OILS': co2 = 3.0; break; // Oils are higher
    case 'NUTS_SEEDS': co2 = 2.5; break;
  }
  
  if (name.toLowerCase().includes('rice') || name.toLowerCase().includes('chawal')) co2 = 4.0;

  // Adjust for storage overhead (Freezers use more energy, increasing net footprint)
  if (category === 'Freezer') {
    co2 *= 1.15; // +15% CO2 penalty for frozen storage
  }

  return Number(co2.toFixed(2));
};

// 2. Shelf Life Predictor (Days until expiry)
export const predictShelfLife = (name: string, category?: string): number | null => {
  // If stored in the freezer, it lasts much longer regardless of what it is
  if (category === 'Freezer') return 180;

  // If a perishable Fridge item is left in the Pantry (room temp), it spoils almost instantly!
  if (predictCategory(name) === 'Fridge' && category === 'Pantry') {
    return 1; 
  }

  const match = matchCategory(name);
  
  switch (match) {
    case 'MEAT': return 3;
    case 'POULTRY': return 3;
    case 'SEAFOOD': return 2;
    case 'EGG': return 21;
    case 'DAIRY': 
      const n = name.toLowerCase();
      if (n.includes('cheese') || n.includes('butter')) return 30;
      if (n.includes('milk') || n.includes('dudh')) return 7;
      return 5; // Curd/Yogurt
    case 'VEGETABLES': 
      if (name.toLowerCase().includes('potato') || name.toLowerCase().includes('onion')) return 30;
      if (name.toLowerCase().includes('spinach') || name.toLowerCase().includes('leaf') || name.toLowerCase().includes('saag')) return 4;
      return 7; // Average veg
    case 'FRUITS': 
      if (name.toLowerCase().includes('berry')) return 4;
      if (name.toLowerCase().includes('apple')) return 30;
      return 10; // Average fruit
    case 'GRAINS': return 365;
    case 'LEGUMES': return 365;
    case 'SPICES_OILS': return 365;
    case 'NUTS_SEEDS': return 180;
    case 'UNKNOWN': return 14; // Generic fallback for unknown items
  }

  return 14;
};

// 3. Category Predictor
export const predictCategory = (name: string): 'Fridge' | 'Pantry' | null => {
  const n = name.toLowerCase();
  if (n.includes('ice cream') || n.includes('frozen')) return 'Fridge';

  const match = matchCategory(name);
  
  switch (match) {
    case 'MEAT': 
    case 'POULTRY': 
    case 'SEAFOOD': 
    case 'DAIRY': 
    case 'EGG': 
      return 'Fridge';
    case 'VEGETABLES': 
      if (n.includes('potato') || n.includes('onion') || n.includes('garlic')) return 'Pantry';
      return 'Fridge';
    case 'FRUITS': 
      if (n.includes('banana') || n.includes('avocado')) return 'Pantry';
      return 'Fridge';
    case 'GRAINS': 
    case 'LEGUMES': 
    case 'SPICES_OILS': 
    case 'NUTS_SEEDS': 
      return 'Pantry';
    case 'UNKNOWN':
      return 'Fridge'; // Safest fallback for unknown raw foods is the fridge to prevent spoilage
  }
  
  return null;
};

// 4. Sustainability Score Predictor
export const predictSustainabilityScore = (mealLogs: any[], wasteLogs: any[]): number => {
  let score = 50;
  
  mealLogs.forEach(meal => {
     const reward = Math.max(1, 5 - (meal.carbonScore * 0.5));
     score += reward;
  });

  wasteLogs.forEach(waste => {
     const penalty = 5 + ((waste.carbonScore || 0) * 1.5);
     score -= penalty;
  });
  
  return Math.max(0, Math.min(100, Math.round(score)));
};
