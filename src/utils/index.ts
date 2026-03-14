import { format, parseISO } from 'date-fns';

import type { FoodLog } from '../types';

// Date utilities
export const formatDate = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'EEEE, MMMM d, yyyy');
};

export const getDateKey = (date: Date): string => {
  return format(date, 'yyyy-MM-dd');
};

// Food Log utilities
export const createEmptyFoodLog = (date: Date): FoodLog => ({
  date: getDateKey(date),
  breakfast: {
    time: '',
    meatDairy: '',
    vegetablesFruits: '',
    breadsCerealsGrains: '',
    fats: '',
    candySweets: '',
    waterIntake: '',
    otherDrinks: '',
  },
  lunch: {
    time: '',
    meatDairy: '',
    vegetablesFruits: '',
    breadsCerealsGrains: '',
    fats: '',
    candySweets: '',
    waterIntake: '',
    otherDrinks: '',
  },
  dinner: {
    time: '',
    meatDairy: '',
    vegetablesFruits: '',
    breadsCerealsGrains: '',
    fats: '',
    candySweets: '',
    waterIntake: '',
    otherDrinks: '',
  },
  midMorningSnack: {
    time: '',
    snack: '',
  },
  midDaySnack: {
    time: '',
    snack: '',
  },
  nighttimeSnack: {
    time: '',
    snack: '',
  },
  bowelMovements: '',
  exercise: '',
  dailyWaterIntake: '',
  sleepQuality: 0,
  sleepHours: '',
  notes: '',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

// Validation utilities
// Note: validation logic was moved to `src/schemas/foodLogSchema.ts`.

// Local Storage utilities
export const getLocalStorageKey = (date: Date): string => {
  return `foodLog_${getDateKey(date)}`;
};

export const saveToLocalStorage = (date: Date, log: FoodLog): void => {
  try {
    const key = getLocalStorageKey(date);
    localStorage.setItem(key, JSON.stringify(log));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
};

export const loadFromLocalStorage = (date: Date): FoodLog | null => {
  try {
    const key = getLocalStorageKey(date);
    const stored = localStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
  }
  return null;
};

// Debounce utility for auto-save
export const debounce = <T extends (...args: any[]) => void>(
  func: T,
  waitFor: number
): T & { cancel: () => void } => {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  const debounced = ((...args: any[]) => {
    if (timeout !== null) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(() => func(...args), waitFor);
  }) as T & { cancel: () => void };
  debounced.cancel = () => {
    if (timeout !== null) {
      clearTimeout(timeout);
      timeout = null;
    }
  };
  return debounced;
};
