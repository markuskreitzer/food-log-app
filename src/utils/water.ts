/**
 * Water utility functions for parsing and formatting water intake values
 */

// Conversion constants
const ML_TO_OZ = 0.033814;
const L_TO_OZ = 33.814;
const CUPS_TO_OZ = 8;
const PINTS_TO_OZ = 16;
const QUARTS_TO_OZ = 32;

/**
 * Parse various water input formats into ounces
 * Supports: "64 oz", "2 l", "750 ml", "2 cups", "2 qt", plain numbers
 */
export function parseOz(input: string | number): number {
  if (typeof input === 'number') {
    return input;
  }

  if (!input || typeof input !== 'string') {
    return 0;
  }

  const normalized = input.toLowerCase().trim();
  const numMatch = normalized.match(/^(\d+(?:\.\d+)?)/);

  if (!numMatch) {
    return 0;
  }

  const value = parseFloat(numMatch[1]);

  if (normalized.includes('ml')) {
    return value * ML_TO_OZ;
  } else if (normalized.includes('l') && !normalized.includes('ml')) {
    return value * L_TO_OZ;
  } else if (normalized.includes('cup')) {
    return value * CUPS_TO_OZ;
  } else if (normalized.includes('pint') || normalized.includes('pt')) {
    return value * PINTS_TO_OZ;
  } else if (normalized.includes('quart') || normalized.includes('qt')) {
    return value * QUARTS_TO_OZ;
  } else if (normalized.includes('oz')) {
    return value;
  } else {
    // Plain number - apply legacy conversion logic:
    // Small numbers (≤10) are likely quarts, larger are likely ounces
    return value <= 10 ? value * QUARTS_TO_OZ : value;
  }
}

/**
 * Format ounces as a standard display string
 */
export function formatOz(amount: number): string {
  if (!amount || amount <= 0) {
    return '0 oz';
  }

  // Round to 1 decimal place if needed, otherwise show as integer
  const rounded = Math.round(amount * 10) / 10;
  return rounded % 1 === 0 ? `${Math.round(rounded)} oz` : `${rounded} oz`;
}

/**
 * Normalize water input to standard ounces string format
 * This is the canonical function for converting any water input to the standard format
 */
export function normalizeWaterInput(input: string | number): string {
  const ounces = parseOz(input);
  return formatOz(ounces);
}