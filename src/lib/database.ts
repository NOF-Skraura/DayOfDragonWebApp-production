/**
 * Database utility functions
 * This file provides helper functions for common operations
 */

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Convert JavaScript Date to Unix timestamp (milliseconds)
 */
export function dateToTimestamp(date: Date = new Date()): number {
  return date.getTime();
}

/**
 * Convert Unix timestamp to JavaScript Date
 */
export function timestampToDate(timestamp: number): Date {
  return new Date(timestamp);
}

/**
 * Convert boolean to SQLite integer (0 or 1)
 */
export function boolToInt(value: boolean): number {
  return value ? 1 : 0;
}

/**
 * Convert SQLite integer to boolean
 */
export function intToBool(value: number): boolean {
  return value === 1;
}