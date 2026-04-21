import { format, getDay } from 'date-fns';
import type { Ground, OperatingHoursMap } from '../../types/ground';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ValidationResult {
  isValid: boolean;
  error: string | null;
}

// ---------------------------------------------------------------------------
// getDayKey
// ---------------------------------------------------------------------------

/**
 * Returns lowercase day key: 'monday', 'tuesday' etc using date-fns format.
 */
export function getDayKey(date: Date): string {
  return format(date, 'EEEE').toLowerCase();
}

// ---------------------------------------------------------------------------
// formatTimeDisplay
// ---------------------------------------------------------------------------

/**
 * Converts "14:00" → "2:00 PM", "09:00" → "9:00 AM".
 */
export function formatTimeDisplay(time: string): string {
  if (!time) return '';
  const [hourStr, minuteStr] = time.split(':');
  const hour = parseInt(hourStr, 10);
  const period = hour >= 12 ? 'PM' : 'AM';
  const formattedHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${formattedHour}:${minuteStr} ${period}`;
}

// ---------------------------------------------------------------------------
// parseHHMM
// ---------------------------------------------------------------------------

/**
 * Converts "14:30" to minutes since midnight: 870.
 */
export function parseHHMM(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

// ---------------------------------------------------------------------------
// Helper — capitalize first letter
// ---------------------------------------------------------------------------

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// ---------------------------------------------------------------------------
// isGroundOpenAt
// ---------------------------------------------------------------------------

/**
 * Validates whether a ground is available during the requested time window.
 */
export function isGroundOpenAt(
  ground: Ground,
  date: Date,
  startTime: string,
  endTime: string,
): ValidationResult {
  // 1. If ground.is_24_hours is true → valid
  if (ground.is_24_hours) {
    return { isValid: true, error: null };
  }

  // 2. If ground.operating_hours is null or empty string → valid
  if (!ground.operating_hours || ground.operating_hours.trim() === '') {
    return { isValid: true, error: null };
  }

  // 3. Parse JSON from ground.operating_hours
  let hoursMap: OperatingHoursMap;
  try {
    hoursMap = JSON.parse(ground.operating_hours) as OperatingHoursMap;
  } catch (error) {
    console.warn('Failed to parse operating_hours JSON:', ground.operating_hours);
    return { isValid: true, error: null };
  }

  // 4. Get day of week from date param as lowercase string
  const dayKey = getDayKey(date);
  const dayHours = hoursMap[dayKey];

  if (!dayHours) {
    return { isValid: true, error: null };
  }

  // 5. If day.is_closed is true → invalid
  if (dayHours.is_closed) {
    return {
      isValid: false,
      error: `This ground is closed on ${capitalize(dayKey)}s`,
    };
  }

  // 6. Check time ranges
  const requestStart = parseHHMM(startTime);
  const requestEnd = parseHHMM(endTime);
  const groundOpen = parseHHMM(dayHours.open);
  const groundClose = parseHHMM(dayHours.close);

  if (requestStart < groundOpen) {
    return {
      isValid: false,
      error: `This ground opens at ${formatTimeDisplay(dayHours.open)} on ${capitalize(dayKey)}s`,
    };
  }

  if (requestEnd > groundClose) {
    return {
      isValid: false,
      error: `This ground closes at ${formatTimeDisplay(dayHours.close)} on ${capitalize(dayKey)}s`,
    };
  }

  return { isValid: true, error: null };
}