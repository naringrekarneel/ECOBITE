import { describe, it, expect } from 'vitest';
import { 
  calculateImpact, 
  calculateSustainabilityScore, 
  calculateWastePenalty,
  FoodFactors 
} from '../src/index';

describe('Carbon Engine Unit Tests', () => {

  const mockBeefFactors: FoodFactors = {
    co2PerKg: 27.0,
    waterPerKg: 15415,
    landPerKg: 326
  };

  describe('calculateImpact()', () => {
    it('correctly calculates impact in kilograms', () => {
      const result = calculateImpact(2, 'kg', mockBeefFactors);
      expect(result.co2e_kg).toBe(54.0);
      expect(result.water_liters).toBe(30830.0);
      expect(result.land_m2).toBe(652.0);
    });

    it('correctly converts and calculates grams', () => {
      const result = calculateImpact(500, 'grams', mockBeefFactors);
      expect(result.co2e_kg).toBe(13.5);
    });

    it('throws an error for unsupported units', () => {
      // @ts-expect-error testing invalid input
      expect(() => calculateImpact(1, 'gallons', mockBeefFactors)).toThrow('Unsupported unit: gallons');
    });
  });

  describe('calculateSustainabilityScore()', () => {
    it('returns 100 for zero emissions', () => {
      expect(calculateSustainabilityScore(0)).toBe(100);
    });

    it('returns 0 if budget is exceeded', () => {
      // Daily budget is default 1.56kg. Consuming 2kg exceeds it.
      expect(calculateSustainabilityScore(2.0)).toBe(0);
    });

    it('returns a correct partial score', () => {
      // 0.78 is exactly 50% of the 1.56 budget.
      // Score should be 100 - 50 = 50.
      expect(calculateSustainabilityScore(0.78)).toBe(50);
    });
  });

  describe('calculateWastePenalty()', () => {
    it('applies a 1.5x penalty to all metrics', () => {
      const baseImpact = { co2e_kg: 10, water_liters: 100, land_m2: 50 };
      const penalized = calculateWastePenalty(baseImpact);
      
      expect(penalized.co2e_kg).toBe(15);
      expect(penalized.water_liters).toBe(150);
      expect(penalized.land_m2).toBe(75);
    });
  });

});
