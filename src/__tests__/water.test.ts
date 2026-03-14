import { describe, expect,it } from 'vitest';

import { formatOz, normalizeWaterInput,parseOz } from '../utils/water';

describe('Water Utilities', () => {
  describe('parseOz', () => {
    it('should handle plain ounce values', () => {
      expect(parseOz('64 oz')).toBe(64);
      expect(parseOz('32 oz')).toBe(32);
      expect(parseOz('8oz')).toBe(8);
    });

    it('should handle milliliter values', () => {
      expect(parseOz('500 ml')).toBeCloseTo(16.91, 2);
      expect(parseOz('750ml')).toBeCloseTo(25.36, 2);
      expect(parseOz('1000 ml')).toBeCloseTo(33.81, 2);
    });

    it('should handle liter values', () => {
      expect(parseOz('1 l')).toBeCloseTo(33.81, 2);
      expect(parseOz('2l')).toBeCloseTo(67.63, 2);
      expect(parseOz('1.5 l')).toBeCloseTo(50.72, 2);
    });

    it('should handle cup values', () => {
      expect(parseOz('2 cups')).toBe(16);
      expect(parseOz('4 cup')).toBe(32);
      expect(parseOz('1cup')).toBe(8);
    });

    it('should handle quart values', () => {
      expect(parseOz('2 qt')).toBe(64);
      expect(parseOz('1 quart')).toBe(32);
      expect(parseOz('3quarts')).toBe(96);
    });

    it('should handle pint values', () => {
      expect(parseOz('2 pt')).toBe(32);
      expect(parseOz('1 pint')).toBe(16);
      expect(parseOz('3pints')).toBe(48);
    });

    it('should handle plain numbers with legacy conversion logic', () => {
      // Small numbers (≤10) treated as quarts
      expect(parseOz('2')).toBe(64); // 2 quarts = 64 oz
      expect(parseOz('1')).toBe(32); // 1 quart = 32 oz
      expect(parseOz('10')).toBe(320); // 10 quarts = 320 oz

      // Large numbers treated as ounces
      expect(parseOz('64')).toBe(64);
      expect(parseOz('32')).toBe(32);
      expect(parseOz('100')).toBe(100);
    });

    it('should handle numeric inputs', () => {
      expect(parseOz(64)).toBe(64);
      expect(parseOz(32.5)).toBe(32.5);
    });

    it('should handle invalid inputs', () => {
      expect(parseOz('')).toBe(0);
      expect(parseOz('invalid')).toBe(0);
      expect(parseOz('abc ml')).toBe(0);
    });
  });

  describe('formatOz', () => {
    it('should format whole numbers', () => {
      expect(formatOz(64)).toBe('64 oz');
      expect(formatOz(32)).toBe('32 oz');
      expect(formatOz(8)).toBe('8 oz');
    });

    it('should format decimal numbers', () => {
      expect(formatOz(16.5)).toBe('16.5 oz');
      expect(formatOz(32.25)).toBe('32.3 oz'); // Rounds to 1 decimal
      expect(formatOz(64.12)).toBe('64.1 oz');
    });

    it('should handle zero and negative values', () => {
      expect(formatOz(0)).toBe('0 oz');
      expect(formatOz(-5)).toBe('0 oz');
    });

    it('should round properly', () => {
      expect(formatOz(16.95)).toBe('17 oz'); // Rounds up to whole
      expect(formatOz(16.94)).toBe('16.9 oz'); // Stays decimal
    });
  });

  describe('normalizeWaterInput', () => {
    it('should normalize various inputs to standard format', () => {
      expect(normalizeWaterInput('64 oz')).toBe('64 oz');
      expect(normalizeWaterInput('2 l')).toBe('67.6 oz');
      expect(normalizeWaterInput('750 ml')).toBe('25.4 oz');
      expect(normalizeWaterInput('2 cups')).toBe('16 oz');
      expect(normalizeWaterInput('2 qt')).toBe('64 oz');
      expect(normalizeWaterInput('2')).toBe('64 oz'); // Legacy: 2 quarts
      expect(normalizeWaterInput('64')).toBe('64 oz'); // Large number as oz
    });

    it('should handle numeric inputs', () => {
      expect(normalizeWaterInput(64)).toBe('64 oz');
      expect(normalizeWaterInput(16.5)).toBe('16.5 oz');
    });
  });
});