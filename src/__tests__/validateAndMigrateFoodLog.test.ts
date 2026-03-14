import { describe, expect,it } from 'vitest';

import { validateAndMigrateFoodLog } from '../schemas/foodLogSchema';

describe('validateAndMigrateFoodLog', () => {
  const createBasicFoodLog = () => ({
    id: 'test-id',
    date: '2025-09-26',
    breakfast: {
      time: '8:00 AM',
      meatDairy: 'eggs',
      vegetablesFruits: 'spinach',
      breadsCerealsGrains: 'toast',
      fats: '',
      candySweets: '',
      otherDrinks: 'coffee',
      waterIntake: '16 oz'
    },
    lunch: {
      time: '12:00 PM',
      meatDairy: '',
      vegetablesFruits: '',
      breadsCerealsGrains: '',
      fats: '',
      candySweets: '',
      otherDrinks: '',
      waterIntake: ''
    },
    dinner: {
      time: '6:00 PM',
      meatDairy: '',
      vegetablesFruits: '',
      breadsCerealsGrains: '',
      fats: '',
      candySweets: '',
      otherDrinks: '',
      waterIntake: ''
    },
    midMorningSnack: { time: '', snack: '' },
    midDaySnack: { time: '', snack: '' },
    nighttimeSnack: { time: '', snack: '' },
    bowelMovements: '',
    exercise: '',
    dailyWaterIntake: '64 oz',
    sleepHours: '8h',
    sleepQuality: 80,
    notes: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });

  describe('Sleep Quality Migration', () => {
    it('should convert 1-5 scale to percentage', () => {
      const foodLog = createBasicFoodLog();
      foodLog.sleepQuality = 3; // 3/5 scale

      const result = validateAndMigrateFoodLog(foodLog);

      expect(result.success).toBe(true);
      if (result.success && result.data) {
        expect(result.data.sleepQuality).toBe(60); // 3 * 20 = 60%
      }
    });

    it('should convert all values in 1-5 scale', () => {
      const testCases = [
        { input: 1, expected: 20 },
        { input: 2, expected: 40 },
        { input: 3, expected: 60 },
        { input: 4, expected: 80 },
        { input: 5, expected: 100 }
      ];

      testCases.forEach(({ input, expected }) => {
        const foodLog = createBasicFoodLog();
        foodLog.sleepQuality = input;

        const result = validateAndMigrateFoodLog(foodLog);

        expect(result.success).toBe(true);
        if (result.success && result.data) {
          expect(result.data.sleepQuality).toBe(expected);
        }
      });
    });

    it('should leave percentage values unchanged', () => {
      const testCases = [0, 25, 50, 75, 100];

      testCases.forEach((percentage) => {
        const foodLog = createBasicFoodLog();
        foodLog.sleepQuality = percentage;

        const result = validateAndMigrateFoodLog(foodLog);

        expect(result.success).toBe(true);
        if (result.success && result.data) {
          expect(result.data.sleepQuality).toBe(percentage);
        }
      });
    });

    it('should handle edge cases', () => {
      const foodLog = createBasicFoodLog();
      foodLog.sleepQuality = 0;

      const result = validateAndMigrateFoodLog(foodLog);

      expect(result.success).toBe(true);
      if (result.success && result.data) {
        expect(result.data.sleepQuality).toBe(0);
      }
    });
  });

  describe('Water Intake Normalization', () => {
    it('should convert quarts to ounces', () => {
      const foodLog = createBasicFoodLog();
      foodLog.dailyWaterIntake = '2 qt';

      const result = validateAndMigrateFoodLog(foodLog);

      expect(result.success).toBe(true);
      if (result.success && result.data) {
        expect(result.data.dailyWaterIntake).toBe('64 oz'); // 2 * 32 = 64 oz
      }
    });

    it('should convert various quart formats', () => {
      const testCases = [
        { input: '1 quart', expected: '32 oz' },
        { input: '2 quarts', expected: '64 oz' },
        { input: '0.5 qt', expected: '16 oz' },
        { input: '1.5 quarts', expected: '48 oz' }
      ];

      testCases.forEach(({ input, expected }) => {
        const foodLog = createBasicFoodLog();
        foodLog.dailyWaterIntake = input;

        const result = validateAndMigrateFoodLog(foodLog);

        expect(result.success).toBe(true);
        if (result.success && result.data) {
          expect(result.data.dailyWaterIntake).toBe(expected);
        }
      });
    });

    it('should handle unitless numeric values', () => {
      const testCases = [
        { input: '2', expected: '64 oz' }, // Small number as quarts
        { input: '64', expected: '64 oz' }, // Large number as ounces
        { input: '8', expected: '256 oz' }, // 8 quarts = 256 oz
        { input: '32', expected: '32 oz' } // 32 ounces
      ];

      testCases.forEach(({ input, expected }) => {
        const foodLog = createBasicFoodLog();
        foodLog.dailyWaterIntake = input;

        const result = validateAndMigrateFoodLog(foodLog);

        expect(result.success).toBe(true);
        if (result.success && result.data) {
          expect(result.data.dailyWaterIntake).toBe(expected);
        }
      });
    });

    it('should leave ounces unchanged', () => {
      const foodLog = createBasicFoodLog();
      foodLog.dailyWaterIntake = '64 oz';

      const result = validateAndMigrateFoodLog(foodLog);

      expect(result.success).toBe(true);
      if (result.success && result.data) {
        expect(result.data.dailyWaterIntake).toBe('64 oz');
      }
    });
  });

  describe('Time Format Migration', () => {
    it('should handle various time formats', () => {
      const testCases = [
        { input: '8:00 AM', expected: '8:00 AM' },
        { input: '8:00 am', expected: '8:00 AM' },
        { input: '20:00', expected: '8:00 PM' },
        { input: '08:30', expected: '8:30 AM' },
        { input: '13:45', expected: '1:45 PM' },
        { input: '12:00', expected: '12:00 PM' },
        { input: '00:00', expected: '12:00 AM' }
      ];

      testCases.forEach(({ input, expected }) => {
        const foodLog = createBasicFoodLog();
        foodLog.breakfast.time = input;

        const result = validateAndMigrateFoodLog(foodLog);

        expect(result.success).toBe(true);
        if (result.success && result.data) {
          expect(result.data.breakfast.time).toBe(expected);
        }
      });
    });

    it('should provide default time for invalid formats', () => {
      const testCases = ['', 'invalid', '25:00', 'abc'];

      testCases.forEach((invalidTime) => {
        const foodLog = createBasicFoodLog();
        foodLog.breakfast.time = invalidTime;

        const result = validateAndMigrateFoodLog(foodLog);

        expect(result.success).toBe(true);
        if (result.success && result.data) {
          expect(result.data.breakfast.time).toBe('12:00 PM');
        }
      });
    });
  });

  describe('Data Integrity', () => {
    it('should preserve all other fields unchanged', () => {
      const foodLog = createBasicFoodLog();

      const result = validateAndMigrateFoodLog(foodLog);

      expect(result.success).toBe(true);
      if (result.success && result.data) {
        expect(result.data.id).toBe(foodLog.id);
        expect(result.data.date).toBe(foodLog.date);
        expect(result.data.breakfast.meatDairy).toBe(foodLog.breakfast.meatDairy);
        expect(result.data.notes).toBe(foodLog.notes);
        expect(result.data.exercise).toBe(foodLog.exercise);
      }
    });

    it('should handle missing optional fields', () => {
      const minimalLog = {
        id: 'test',
        date: '2025-09-26',
        breakfast: {
          time: '',
          meatDairy: '',
          vegetablesFruits: '',
          breadsCerealsGrains: '',
          fats: '',
          candySweets: '',
          otherDrinks: '',
          waterIntake: ''
        },
        lunch: {
          time: '',
          meatDairy: '',
          vegetablesFruits: '',
          breadsCerealsGrains: '',
          fats: '',
          candySweets: '',
          otherDrinks: '',
          waterIntake: ''
        },
        dinner: {
          time: '',
          meatDairy: '',
          vegetablesFruits: '',
          breadsCerealsGrains: '',
          fats: '',
          candySweets: '',
          otherDrinks: '',
          waterIntake: ''
        },
        midMorningSnack: { time: '', snack: '' },
        midDaySnack: { time: '', snack: '' },
        nighttimeSnack: { time: '', snack: '' },
        bowelMovements: '',
        exercise: '',
        dailyWaterIntake: '',
        sleepHours: '',
        sleepQuality: 0,
        notes: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const result = validateAndMigrateFoodLog(minimalLog);

      expect(result.success).toBe(true);
    });

    it('should fail validation for invalid data structure', () => {
      const invalidLog = {
        id: 'test',
        // Missing required fields
        breakfast: {}
      };

      const result = validateAndMigrateFoodLog(invalidLog);

      expect(result.success).toBe(false);
      expect(result.errors).toBeDefined();
    });
  });
});