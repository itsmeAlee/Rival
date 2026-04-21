import { format, getDay } from 'date-fns';
import type { GroundDocument, OperatingHoursMap } from '../../types/ground';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ValidationResult {
  isValid: boolean;
  error: string | null;
}

// ---------------------------------------------------------------------------
// parseOperatingHours
// ---------------------------------------------------------------------------

/**
 * Safely parses the operating_hours JSON string from the ground document.
 */
export function parseOperatingHours(jsonString: string | null): OperatingHoursMap | null {
  if (!jsonString) return null;
  try {
    return JSON.parse(jsonString) as OperatingHoursMap;
  } catch (error) {
    console.error('Failed to parse operating hours JSON:', error);
    return null;
  }
}

// ---------------------------------------------------------------------------
// getDayName
// ---------------------------------------------------------------------------

/**
 * Returns the lowercase day name for a given date.
 */
export function getDayName(date: Date): string {
  const days = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
  ];
  return days[getDay(date)];
}

// ---------------------------------------------------------------------------
// isGroundOpenAt
// ---------------------------------------------------------------------------

/**
 * Checks if a ground is open for a given date and time range.
 * Logic:
 * 1. If ground is_24_hours -> return true
 * 2. Parse operating_hours JSON
 * 3. Find today's hours
 * 4. Check if startTime and endTime fall within open/close window
 */
export function isGroundOpenAt(
  ground: GroundDocument,
  date: Date,
  startTime: string,
  endTime: string,
): ValidationResult {
  if (ground.is_24_hours) return { isValid: true, error: null };

  const hoursMap = parseOperatingHours(ground.operating_hours);
  if (!hoursMap) {
    // If no hours defined and not 24h, assume open but log warning
    return { isValid: true, error: null };
  }

  const dayName = getDayName(date);
  const todayHours = hoursMap[dayName];

  if (!todayHours || todayHours.is_closed) {
    return { isValid: false, error: `The ground is closed on ${dayName}` };
  }

  // Time comparison (HH:MM strings)
  const isStartValid = startTime >= todayHours.open && startTime <= todayHours.close;
  const isEndValid = endTime >= todayHours.open && endTime <= todayHours.close;

  if (!isStartValid || !isEndValid) {
    return {
      isValid: false,
      error: `Ground is only open from ${todayHours.open} to ${todayHours.close} on ${dayName}`,
    };
  }

  return { isValid: true, error: null };
}