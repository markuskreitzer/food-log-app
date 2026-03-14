import { format, subDays } from 'date-fns';
import { useCallback, useEffect, useState } from 'react';

import { validateAndMigrateFoodLog } from '../schemas/foodLogSchema';
import { firestoreService } from '../services/firestore';
import type { FoodLog } from '../types';
import { getDateKey, loadFromLocalStorage } from '../utils';
import {
  convertFoodLogToTimelineEntries,
  type TimelineDayData,
} from '../utils/timeline';
import { useAuth } from './useAuth';

export function useTimelineData(days: number = 7) {
  const { user } = useAuth();
  const [timelineData, setTimelineData] = useState<TimelineDayData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTimelineData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const timelineEntries: TimelineDayData[] = [];

      // If authenticated, fetch a date range in one query for performance
      if (user) {
        const endDate = new Date();
        const startDate = subDays(endDate, days - 1);
        const startKey = getDateKey(startDate);
        const endKey = getDateKey(endDate);

        const rangeResult = await firestoreService.getFoodLogsByDateRange(
          user.uid,
          startKey,
          endKey
        );

        if (rangeResult.success && rangeResult.data) {
          // Map each log to a timeline day (only include days with visible entries)
          for (const log of rangeResult.data) {
            const validation = validateAndMigrateFoodLog(log);
            if (validation.success && validation.data) {
              const validLog = validation.data;
              const entries = convertFoodLogToTimelineEntries(validLog);
              if (entries.length > 0) {
                const dateObj = new Date(validLog.date);
                timelineEntries.push({
                  id: `day-${validLog.date}`,
                  date: validLog.date,
                  displayDate: format(dateObj, 'EEEE, MMM d, yyyy'),
                  entries,
                });
              }
            } else {
              console.warn(
                'Timeline validation failed for log, skipping:',
                validation.errors
              );
            }
          }

          // Sort by date descending
          timelineEntries.sort((a, b) => (a.date < b.date ? 1 : -1));
          setTimelineData(timelineEntries);
          return;
        } else if (rangeResult.error) {
          console.warn(
            'Falling back to per-day/local timeline due to Firestore range query error:',
            rangeResult.error
          );
        }
      }

      // Fallback: walk back by day using localStorage and per-day fetches
      for (let i = 0; i < days; i++) {
        const date = subDays(new Date(), i);
        const dateKey = getDateKey(date);
        let foodLog: FoodLog | null = null;

        if (user) {
          const result = await firestoreService.getFoodLogByDate(
            user.uid,
            dateKey
          );
          if (result.success && result.data) {
            const validation = validateAndMigrateFoodLog(result.data);
            if (validation.success && validation.data) {
              foodLog = validation.data;
            } else {
              console.error(
                `Timeline data validation failed for ${dateKey}:`,
                validation.errors
              );
              foodLog = loadFromLocalStorage(date);
            }
          }
        }

        if (!foodLog) {
          const localLog = loadFromLocalStorage(date);
          if (localLog) {
            const validation = validateAndMigrateFoodLog(localLog);
            if (validation.success && validation.data) {
              foodLog = validation.data;
            } else {
              console.error(
                `Timeline localStorage validation failed for ${dateKey}:`,
                validation.errors
              );
              foodLog = localLog;
            }
          }
        }

        const entries = foodLog ? convertFoodLogToTimelineEntries(foodLog) : [];
        if (entries.length > 0) {
          timelineEntries.push({
            id: `day-${dateKey}`,
            date: dateKey,
            displayDate: format(date, 'EEEE, MMM d, yyyy'),
            entries,
          });
        }
      }

      setTimelineData(timelineEntries);
    } catch (err) {
      setError('Failed to load timeline data');
      console.error('Error loading timeline data:', err);
    } finally {
      setLoading(false);
    }
  }, [user, days]);

  const getDaySummary = useCallback(
    (date: Date) => {
      const dateKey = getDateKey(date);
      const dayData = timelineData.find(day => day.date === dateKey);

      if (!dayData) {
        return { meals: 0, snacks: 0, waterIntake: 0 };
      }

      const meals = dayData.entries.filter(entry =>
        ['breakfast', 'lunch', 'dinner'].includes(entry.type)
      ).length;

      const snacks = dayData.entries.filter(
        entry => entry.type === 'snack'
      ).length;

      const waterIntake = dayData.entries.reduce(
        (total, entry) => total + entry.waterIntake,
        0
      );

      return { meals, snacks, waterIntake };
    },
    [timelineData]
  );

  useEffect(() => {
    loadTimelineData();
  }, [loadTimelineData]);

  return {
    timelineData,
    loading,
    error,
    refreshTimelineData: loadTimelineData,
    getDaySummary,
  };
}
