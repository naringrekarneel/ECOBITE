/**
 * EcoBite Carbon Engine
 * A standalone, reusable TypeScript package for calculating the environmental impact of food consumption and waste.
 */

export interface FoodFactors {
  co2PerKg: number;    // kg CO2 equivalent per kg of product
  waterPerKg: number;  // Liters of fresh water per kg of product
  landPerKg: number;   // Square meters of land use per kg of product
}

export interface ImpactResult {
  co2e_kg: number;
  water_liters: number;
  land_m2: number;
}

/**
 * Calculates the total environmental impact based on quantity and standard factors.
 * 
 * @param quantity The amount of food consumed or wasted
 * @param unit The unit of the quantity ('grams', 'kg', 'lbs', 'oz')
 * @param factors The environmental factors for that specific food item
 * @returns The absolute impact values
 */
export const calculateImpact = (
  quantity: number,
  unit: 'grams' | 'kg' | 'lbs' | 'oz',
  factors: FoodFactors
): ImpactResult => {
  let quantityInKg = 0;

  switch (unit) {
    case 'grams':
      quantityInKg = quantity / 1000;
      break;
    case 'kg':
      quantityInKg = quantity;
      break;
    case 'lbs':
      quantityInKg = quantity * 0.453592;
      break;
    case 'oz':
      quantityInKg = quantity * 0.0283495;
      break;
    default:
      throw new Error(`Unsupported unit: ${unit}`);
  }

  return {
    co2e_kg: Number((quantityInKg * factors.co2PerKg).toFixed(3)),
    water_liters: Number((quantityInKg * factors.waterPerKg).toFixed(1)),
    land_m2: Number((quantityInKg * factors.landPerKg).toFixed(2)),
  };
};

/**
 * Calculates a 'Sustainability Score' (0-100) for a given meal or day.
 * 100 is perfectly sustainable, 0 is extremely unsustainable.
 * 
 * Assumptions:
 * - The "Planetary Health Diet" (EAT-Lancet Commission) suggests a target of ~1.56kg CO2e per person per day for food.
 * - This function calculates a score based on how much of that daily "budget" a specific meal/log consumes.
 */
export const calculateSustainabilityScore = (
  totalCo2e_kg: number,
  dailyBudget_kg: number = 1.56 // Default to EAT-Lancet target
): number => {
  if (totalCo2e_kg <= 0) return 100;

  // Calculate percentage of budget used
  const percentUsed = (totalCo2e_kg / dailyBudget_kg) * 100;

  // Inverse it so lower percentage used = higher score
  // If you use 50% of your budget, score is 50. If you use 10% of budget, score is 90.
  // If you exceed the budget (>100%), score drops to 0.
  let score = 100 - percentUsed;

  if (score < 0) score = 0;
  if (score > 100) score = 100;

  return Math.round(score);
};

/**
 * Calculates the 'Waste Penalty'
 * Food waste is worse than consumption because the nutrients were never utilized.
 * This applies a 1.5x multiplier penalty to the carbon footprint when calculating scores.
 */
export const calculateWastePenalty = (impactResult: ImpactResult): ImpactResult => {
  const WASTE_PENALTY_MULTIPLIER = 1.5;
  return {
    co2e_kg: Number((impactResult.co2e_kg * WASTE_PENALTY_MULTIPLIER).toFixed(3)),
    water_liters: Number((impactResult.water_liters * WASTE_PENALTY_MULTIPLIER).toFixed(1)),
    land_m2: Number((impactResult.land_m2 * WASTE_PENALTY_MULTIPLIER).toFixed(2)),
  };
};
