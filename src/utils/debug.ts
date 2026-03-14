/**
 * Debug utilities for gating console logs behind environment flags
 */

// Enable debug mode in development or when VITE_DEBUG is explicitly set to 'true'
export const DEBUG =
  import.meta.env.DEV || import.meta.env.VITE_DEBUG === 'true';

/**
 * Debug logger - only logs when DEBUG is true
 */
export const dlog = (...args: any[]) => {
  if (DEBUG) {
    console.log(...args);
  }
};

/**
 * Debug warning - only logs when DEBUG is true
 */
export const dwarn = (...args: any[]) => {
  if (DEBUG) {
    console.warn(...args);
  }
};
