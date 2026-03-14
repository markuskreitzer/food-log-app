import { describe, expect,it } from 'vitest';

import type { FoodLog } from '../types';
import { convertFoodLogToTimelineEntries } from '../utils/timeline';

describe('Timeline Utilities', () => {
  describe('convertFoodLogToTimelineEntries', () => {
    const createEmptyFoodLog = (): FoodLog => ({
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
    });

    it('should return empty array for empty food log', () => {
      const foodLog = createEmptyFoodLog();
      const entries = convertFoodLogToTimelineEntries(foodLog);
      expect(entries).toHaveLength(0);
    });

    it('should convert meals to timeline entries', () => {
      const foodLog = createEmptyFoodLog();
      foodLog.breakfast = {
        ...foodLog.breakfast,
        time: '8:30 AM',
        meatDairy: 'eggs',
        vegetablesFruits: 'spinach',
        waterIntake: '16 oz'
      };
      foodLog.lunch = {
        ...foodLog.lunch,
        meatDairy: 'chicken',
        vegetablesFruits: 'salad'
      };

      const entries = convertFoodLogToTimelineEntries(foodLog);

      expect(entries).toHaveLength(2);
      expect(entries[0]).toEqual({
        time: '8:30 AM',
        type: 'breakfast',
        title: 'Breakfast',
        content: 'eggs, spinach',
        waterIntake: 16
      });
      expect(entries[1]).toEqual({
        time: '12:00 PM', // Default time
        type: 'lunch',
        title: 'Lunch',
        content: 'chicken, salad',
        waterIntake: 0
      });
    });

    it('should convert snacks to timeline entries', () => {
      const foodLog = createEmptyFoodLog();
      foodLog.midMorningSnack = { time: '10:30 AM', snack: 'apple' };
      foodLog.nighttimeSnack = { time: '', snack: 'nuts' };

      const entries = convertFoodLogToTimelineEntries(foodLog);

      expect(entries).toHaveLength(2);
      expect(entries[0]).toEqual({
        time: '10:30 AM',
        type: 'snack',
        title: 'Mid-Morning Snack',
        content: 'apple',
        waterIntake: 0
      });
      expect(entries[1]).toEqual({
        time: '9:00 PM', // Default time
        type: 'snack',
        title: 'Evening Snack',
        content: 'nuts',
        waterIntake: 0
      });
    });

    it('should convert water intake to timeline entry', () => {
      const foodLog = createEmptyFoodLog();
      foodLog.dailyWaterIntake = '64 oz';

      const entries = convertFoodLogToTimelineEntries(foodLog);

      expect(entries).toHaveLength(1);
      expect(entries[0]).toEqual({
        time: '12:00 PM',
        type: 'water',
        title: 'Daily Water Intake',
        content: '64 oz',
        waterIntake: 64
      });
    });

    it('should convert exercise to timeline entry', () => {
      const foodLog = createEmptyFoodLog();
      foodLog.exercise = '30 min running';

      const entries = convertFoodLogToTimelineEntries(foodLog);

      expect(entries).toHaveLength(1);
      expect(entries[0]).toEqual({
        time: '6:00 AM',
        type: 'exercise',
        title: 'Exercise',
        content: '30 min running',
        waterIntake: 0
      });
    });

    it('should convert sleep to timeline entry', () => {
      const foodLog = createEmptyFoodLog();
      foodLog.sleepHours = '8h';
      foodLog.sleepQuality = 75;

      const entries = convertFoodLogToTimelineEntries(foodLog);

      expect(entries).toHaveLength(1);
      expect(entries[0]).toEqual({
        time: '11:00 PM',
        type: 'sleep',
        title: 'Sleep',
        content: '8h, Quality: 75%',
        waterIntake: 0
      });
    });

    it('should handle sleep with only quality', () => {
      const foodLog = createEmptyFoodLog();
      foodLog.sleepQuality = 60;

      const entries = convertFoodLogToTimelineEntries(foodLog);

      expect(entries).toHaveLength(1);
      expect(entries[0].content).toBe('Quality: 60%');
    });

    it('should handle sleep with only hours', () => {
      const foodLog = createEmptyFoodLog();
      foodLog.sleepHours = '7h';

      const entries = convertFoodLogToTimelineEntries(foodLog);

      expect(entries).toHaveLength(1);
      expect(entries[0].content).toBe('7h');
    });

    it('should format meal content properly', () => {
      const foodLog = createEmptyFoodLog();
      foodLog.breakfast = {
        ...foodLog.breakfast,
        meatDairy: 'eggs',
        vegetablesFruits: 'spinach',
        breadsCerealsGrains: 'toast',
        fats: 'butter',
        candySweets: '',
        otherDrinks: 'coffee'
      };

      const entries = convertFoodLogToTimelineEntries(foodLog);

      expect(entries[0].content).toBe('eggs, spinach, toast, butter, coffee');
    });

    it('should handle empty meal content', () => {
      const foodLog = createEmptyFoodLog();
      foodLog.breakfast = {
        ...foodLog.breakfast,
        meatDairy: '',
        vegetablesFruits: '',
        breadsCerealsGrains: '',
        fats: '',
        candySweets: '',
        otherDrinks: ''
      };

      const entries = convertFoodLogToTimelineEntries(foodLog);

      expect(entries).toHaveLength(0); // Should not create entry for empty meal
    });

    it('should sort entries by time', () => {
      const foodLog = createEmptyFoodLog();
      foodLog.dinner = { ...foodLog.dinner, meatDairy: 'fish' }; // 6:00 PM
      foodLog.breakfast = { ...foodLog.breakfast, meatDairy: 'eggs' }; // 8:00 AM
      foodLog.lunch = { ...foodLog.lunch, meatDairy: 'chicken', time: '1:00 PM' }; // 1:00 PM

      const entries = convertFoodLogToTimelineEntries(foodLog);

      expect(entries).toHaveLength(3);
      expect(entries[0].type).toBe('breakfast'); // 8:00 AM
      expect(entries[1].type).toBe('lunch');     // 1:00 PM
      expect(entries[2].type).toBe('dinner');    // 6:00 PM
    });

    it('should parse water intake amounts correctly', () => {
      const foodLog = createEmptyFoodLog();
      foodLog.breakfast = {
        ...foodLog.breakfast,
        meatDairy: 'eggs',
        waterIntake: '2 cups'
      };
      foodLog.dailyWaterIntake = '1.5 l';

      const entries = convertFoodLogToTimelineEntries(foodLog);

      const breakfastEntry = entries.find(e => e.type === 'breakfast');
      const waterEntry = entries.find(e => e.type === 'water');

      expect(breakfastEntry?.waterIntake).toBeCloseTo(16, 0); // 2 cups = 16 oz
      expect(waterEntry?.waterIntake).toBeCloseTo(50.7, 1);   // 1.5L ≈ 50.7 oz
    });
  });
});