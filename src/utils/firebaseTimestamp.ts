/**
 * Convert Firestore timestamps to ISO strings.
 * Shared by firestore.ts and preferencesService.ts.
 */
export function convertTimestamp(timestamp: unknown): string {
  if (!timestamp) return new Date().toISOString();
  if (
    typeof timestamp === 'object' &&
    timestamp !== null &&
    'toDate' in timestamp
  ) {
    return (timestamp as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof timestamp === 'string') return timestamp;
  return new Date().toISOString();
}
