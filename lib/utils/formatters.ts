import { format, parse, parseISO, differenceInMinutes } from 'date-fns';

/**
 * '50_50' → '50/50 Split'
 * 'loser_pays' → 'Loser Pays'
 * 'host_pays' → 'Host Pays'
 * 'challenger_pays' → 'Challenger Pays'
 */
export function formatCostSplit(costSplitType: string): string {
  switch (costSplitType) {
    case '50_50':
      return '50/50 Split';
    case 'loser_pays':
      return 'Loser Pays';
    case 'host_pays':
      return 'Host Pays';
    case 'challenger_pays':
      return 'Challenger Pays';
    default:
      return costSplitType;
  }
}

/**
 * Converts 'YYYY-MM-DD' to 'Sat, 14 Jun'
 */
export function formatMatchDate(dateString: string): string {
  try {
    return format(parseISO(dateString), 'EEE, dd MMM');
  } catch (error) {
    return dateString;
  }
}

/**
 * Converts '14:00' (24hr) to '2:00 PM'
 */
export function formatMatchTime(time: string): string {
  try {
    const parsed = parse(time, 'HH:mm', new Date());
    return format(parsed, 'h:mm a');
  } catch (error) {
    return time;
  }
}

/**
 * Returns '7:00 PM – 9:00 PM'
 */
export function formatTimeRange(startTime: string, endTime: string): string {
  return `${formatMatchTime(startTime)} – ${formatMatchTime(endTime)}`;
}

/**
 * Returns 'Rs. 3,000'
 */
export function formatPrice(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-IN')}`;
}

/**
 * Calculates difference in minutes and returns '2h 30m' or '1h' etc.
 */
export function formatDuration(startTime: string, endTime: string): string {
  try {
    const today = new Date();
    const start = parse(startTime, 'HH:mm', today);
    const end = parse(endTime, 'HH:mm', today);
    
    // Handle cases where end time is after midnight (simplified for MVP)
    let diff = differenceInMinutes(end, start);
    if (diff < 0) diff += 1440; // Add 24 hours

    const hours = Math.floor(diff / 60);
    const minutes = diff % 60;

    if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h`;
    return `${minutes}m`;
  } catch (error) {
    return '';
  }
}

/**
 * Returns '@username'
 */
export function formatUsername(username: string): string {
  if (!username) return '';
  return username.startsWith('@') ? username : `@${username}`;
}

/**
 * Returns first letter of first word + first letter of second word if exists.
 * 'Ali Hassan' → 'AH', 'Zubair' → 'Z'
 */
export function getInitials(displayName: string): string {
  if (!displayName) return '';
  const parts = displayName.trim().split(/\s+/);
  if (parts.length === 0) return '';
  
  const first = parts[0].charAt(0).toUpperCase();
  const second = parts.length > 1 ? parts[1].charAt(0).toUpperCase() : '';
  
  return first + second;
}
