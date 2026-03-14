/**
 * Timeline utility functions for converting food logs to timeline entries
 */

import type { FoodLog, MealData, SnackData } from '../types';
import { parseOz } from './water';

export interface TimelineEntryData {
  time: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'water' | 'exercise' | 'sleep';
  title: string;
  content: string;
  waterIntake: number;
}

export interface TimelineDayData {
  id: string;
  date: string;
  displayDate: string;
  entries: TimelineEntryData[];
}

/**
 * Check if meal, snack, or string data has meaningful content
 */
const hasContent = (data: MealData | SnackData | string): boolean => {
  if (typeof data === 'string') {
    return data.trim() !== '';
  }
  return Object.values(data).some(value => value && value.toString().trim() !== '');
};

/**
 * Format meal data into a readable string
 */
const formatFoodContent = (meal: MealData): string => {
  const parts = [];
  if (meal.meatDairy.trim()) parts.push(meal.meatDairy);
  if (meal.vegetablesFruits.trim()) parts.push(meal.vegetablesFruits);
  if (meal.breadsCerealsGrains.trim()) parts.push(meal.breadsCerealsGrains);
  if (meal.fats.trim()) parts.push(meal.fats);
  if (meal.candySweets.trim()) parts.push(meal.candySweets);
  if (meal.otherDrinks.trim()) parts.push(meal.otherDrinks);

  return parts.length > 0 ? parts.join(', ') : 'No details recorded';
};

/**
 * Parse water intake string to ounces (using centralized water utilities)
 */
const parseWaterIntake = (waterStr: string): number => {
  if (!waterStr) return 0;
  return parseOz(waterStr);
};

/**
 * Convert a FoodLog to timeline entries
 * This is the canonical function used across the app for timeline conversion
 */
export const convertFoodLogToTimelineEntries = (foodLog: FoodLog): TimelineEntryData[] => {
  const entries: TimelineEntryData[] = [];

  // Add meals
  if (hasContent(foodLog.breakfast)) {
    entries.push({
      time: foodLog.breakfast.time || '8:00 AM',
      type: 'breakfast',
      title: 'Breakfast',
      content: formatFoodContent(foodLog.breakfast),
      waterIntake: parseWaterIntake(foodLog.breakfast.waterIntake)
    });
  }

  if (hasContent(foodLog.lunch)) {
    entries.push({
      time: foodLog.lunch.time || '12:00 PM',
      type: 'lunch',
      title: 'Lunch',
      content: formatFoodContent(foodLog.lunch),
      waterIntake: parseWaterIntake(foodLog.lunch.waterIntake)
    });
  }

  if (hasContent(foodLog.dinner)) {
    entries.push({
      time: foodLog.dinner.time || '6:00 PM',
      type: 'dinner',
      title: 'Dinner',
      content: formatFoodContent(foodLog.dinner),
      waterIntake: parseWaterIntake(foodLog.dinner.waterIntake)
    });
  }

  // Add snacks
  if (hasContent(foodLog.midMorningSnack)) {
    entries.push({
      time: foodLog.midMorningSnack.time || '10:00 AM',
      type: 'snack',
      title: 'Mid-Morning Snack',
      content: foodLog.midMorningSnack.snack,
      waterIntake: 0
    });
  }

  if (hasContent(foodLog.midDaySnack)) {
    entries.push({
      time: foodLog.midDaySnack.time || '3:00 PM',
      type: 'snack',
      title: 'Afternoon Snack',
      content: foodLog.midDaySnack.snack,
      waterIntake: 0
    });
  }

  if (hasContent(foodLog.nighttimeSnack)) {
    entries.push({
      time: foodLog.nighttimeSnack.time || '9:00 PM',
      type: 'snack',
      title: 'Evening Snack',
      content: foodLog.nighttimeSnack.snack,
      waterIntake: 0
    });
  }

  // Add water intake if recorded separately
  if (hasContent(foodLog.dailyWaterIntake)) {
    entries.push({
      time: '12:00 PM',
      type: 'water',
      title: 'Daily Water Intake',
      content: foodLog.dailyWaterIntake,
      waterIntake: parseWaterIntake(foodLog.dailyWaterIntake)
    });
  }

  // Add exercise if recorded
  if (hasContent(foodLog.exercise)) {
    entries.push({
      time: '6:00 AM',
      type: 'exercise',
      title: 'Exercise',
      content: foodLog.exercise,
      waterIntake: 0
    });
  }

  // Add sleep if recorded
  if (foodLog.sleepQuality > 0 || hasContent(foodLog.sleepHours)) {
    const sleepContent = [];
    if (hasContent(foodLog.sleepHours)) sleepContent.push(`${foodLog.sleepHours}`);
    if (foodLog.sleepQuality > 0) {
      // Display sleep quality as percentage (data should be migrated to 0-100 range)
      sleepContent.push(`Quality: ${foodLog.sleepQuality}%`);
    }

    entries.push({
      time: '11:00 PM',
      type: 'sleep',
      title: 'Sleep',
      content: sleepContent.join(', ') || 'Sleep recorded',
      waterIntake: 0
    });
  }

  // Sort entries by time
  return entries.sort((a, b) => {
    const timeA = new Date(`1970-01-01 ${a.time}`).getTime();
    const timeB = new Date(`1970-01-01 ${b.time}`).getTime();
    return timeA - timeB;
  });
};