import { useCallback, useEffect, useRef, useState } from 'react';

import { validateAndMigrateFoodLog } from '../schemas/foodLogSchema';
import { firestoreService } from '../services/firestore';
import type { FoodLog, HealthMetricField, MealData, SnackData } from '../types';
import {
  createEmptyFoodLog,
  debounce,
  getDateKey,
  loadFromLocalStorage,
  saveToLocalStorage,
} from '../utils';
import { useAuth } from './useAuth';

export function useFoodLog(date: Date) {
  const { user } = useAuth();
  const [foodLog, setFoodLog] = useState<FoodLog>(() =>
    createEmptyFoodLog(date)
  );
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Save to Firestore
  const saveFoodLogToFirestore = async (logToSave: FoodLog): Promise<void> => {
    if (!user) return;

    try {
      setSaving(true);
      const result = await firestoreService.upsertFoodLog({
        ...logToSave,
        userId: user.uid,
      });

      if (result.success && result.data) {
        setFoodLog(result.data);
      } else {
        throw new Error(result.error || 'Failed to save food log');
      }
    } catch (err) {
      setError('Failed to save food log to cloud');
      console.error('Error saving to Firestore:', err);
      throw err;
    } finally {
      setSaving(false);
    }
  };

  // Load food log when date or user changes
  useEffect(() => {
    const loadFoodLog = async () => {
      setLoading(true);
      setError(null);

      const dateKey = getDateKey(date);

      try {
        if (user) {
          // Try to load from Firestore first
          const result = await firestoreService.getFoodLogByDate(
            user.uid,
            dateKey
          );

          if (result.success && result.data) {
            // Apply schema validation and migration to loaded data
            const validation = validateAndMigrateFoodLog(result.data);
            if (validation.success && validation.data) {
              setFoodLog(validation.data);
            } else {
              console.error(
                'Failed to validate Firestore data:',
                validation.errors
              );
              setFoodLog(createEmptyFoodLog(date));
            }
          } else {
            // Check if it's an index error
            if (
              result.error &&
              (result.error.includes('index') || result.error.includes('Index'))
            ) {
              setError(
                'Database query failed. Please try refreshing the page or contact support.'
              );
              console.error('Firestore index error:', result.error);
            }

            // If not found in Firestore, try local storage
            const localLog = loadFromLocalStorage(date);
            if (localLog) {
              // Apply schema validation and migration to local data
              const validation = validateAndMigrateFoodLog(localLog);
              if (validation.success && validation.data) {
                setFoodLog(validation.data);
              } else {
                console.error(
                  'Failed to validate localStorage data:',
                  validation.errors
                );
                setFoodLog(createEmptyFoodLog(date));
              }
              // Sync migrated data to Firestore
              try {
                const dataToSync =
                  validation.success && validation.data
                    ? validation.data
                    : localLog;
                if (dataToSync.date) {
                  await saveFoodLogToFirestore({
                    ...dataToSync,
                    userId: user.uid,
                  });
                }
              } catch (syncError) {
                console.error(
                  'Failed to sync local data to Firestore:',
                  syncError
                );
                // Don't show error to user for sync failures
              }
            } else {
              // Create new empty log
              setFoodLog(createEmptyFoodLog(date));
            }
          }
        } else {
          // User not logged in, use local storage only
          const localLog = loadFromLocalStorage(date);
          if (localLog) {
            // Apply schema validation and migration to local data
            const validation = validateAndMigrateFoodLog(localLog);
            if (validation.success && validation.data) {
              setFoodLog(validation.data);
            } else {
              console.error(
                'Failed to validate localStorage data:',
                validation.errors
              );
              setFoodLog(createEmptyFoodLog(date));
            }
          } else {
            setFoodLog(createEmptyFoodLog(date));
          }
        }
      } catch (err) {
        // Check if it's a Firestore/index related error
        if (
          err instanceof Error &&
          (err.message.includes('index') || err.message.includes('Index'))
        ) {
          setError(
            'Database connection issue. Your data may not be fully synced. Please try refreshing the page.'
          );
        } else {
          setError('Failed to load food log');
        }
        console.error('Error loading food log:', err);
        // Fallback to local storage
        const localLog = loadFromLocalStorage(date);
        setFoodLog(localLog || createEmptyFoodLog(date));
      } finally {
        setLoading(false);
      }
    };

    loadFoodLog();
  }, [date, user]);

  // Use refs to avoid stale closures in debounced save
  const dateRef = useRef(date);
  const userRef = useRef(user);
  useEffect(() => {
    dateRef.current = date;
  }, [date]);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // Debounced save function to avoid too many API calls
  const debouncedSave = useCallback(
    debounce(async (logToSave: FoodLog) => {
      // Always save to local storage immediately
      saveToLocalStorage(dateRef.current, logToSave);

      // Try to save to Firestore if user is logged in
      if (userRef.current) {
        try {
          await saveFoodLogToFirestore(logToSave);
        } catch (err) {
          // Error already handled in saveFoodLogToFirestore
        }
      }
    }, 1000),
    []
  );

  // Cancel debounced save on unmount or date/user change
  useEffect(() => {
    return () => debouncedSave.cancel();
  }, [debouncedSave, date, user]);

  // Update meal data
  const updateMeal = (
    meal: keyof Pick<FoodLog, 'breakfast' | 'lunch' | 'dinner'>,
    field: keyof MealData,
    value: string
  ) => {
    setFoodLog(prev => {
      const updated = {
        ...prev,
        [meal]: {
          ...prev[meal],
          [field]: value,
        },
        updatedAt: new Date().toISOString(),
      };

      debouncedSave(updated);
      return updated;
    });
  };

  // Update snack data
  const updateSnack = (
    snack: keyof Pick<
      FoodLog,
      'midMorningSnack' | 'midDaySnack' | 'nighttimeSnack'
    >,
    field: keyof SnackData,
    value: string
  ) => {
    setFoodLog(prev => {
      const updated = {
        ...prev,
        [snack]: {
          ...prev[snack],
          [field]: value,
        },
        updatedAt: new Date().toISOString(),
      };

      debouncedSave(updated);
      return updated;
    });
  };

  // Basic sleep quality validation (0-100 range only, migration handled by schema)
  const validateSleepQuality = (value: number): number => {
    if (value < 0) return 0;
    if (value > 100) return 100;
    return value;
  };

  // Update health metrics
  const updateHealthMetric = (
    field: HealthMetricField,
    value: string | number
  ) => {
    setFoodLog(prev => {
      let validatedValue = value;

      // Apply validation for sleep quality
      if (field === 'sleepQuality' && typeof value === 'number') {
        validatedValue = validateSleepQuality(value);
      }

      const updated = {
        ...prev,
        [field]: validatedValue,
        updatedAt: new Date().toISOString(),
      };

      debouncedSave(updated);
      return updated;
    });
  };

  // Force save (for manual sync)
  const forceSave = async (): Promise<void> => {
    if (user) {
      await saveFoodLogToFirestore(foodLog);
    }
    saveToLocalStorage(date, foodLog);
  };

  // Clear error
  const clearError = () => {
    setError(null);
  };

  return {
    foodLog,
    loading,
    saving,
    error,
    updateMeal,
    updateSnack,
    updateHealthMetric,
    forceSave,
    clearError,
  };
}
