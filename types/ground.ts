import { Models } from 'react-native-appwrite';

/**
 * Shape of a single day entry inside the operating_hours JSON string.
 */
export interface DayHours {
  open: string;   // HH:MM
  close: string;  // HH:MM
  is_closed: boolean;
}

/**
 * Parsed structure of the operating_hours JSON.
 * Keys are lowercase day names: 'monday' through 'sunday'.
 */
export type OperatingHoursMap = Record<string, DayHours>;

export interface GroundDocument extends Models.Document {
  name: string;
  city_id: string;
  address: string;
  sector: string;
  latitude: number;
  longitude: number;
  contact_number: string;
  supported_sports: string[];
  price_per_hour: number;
  images: string[];
  is_verified?: boolean;
  is_active: boolean;
  is_24_hours: boolean;
  operating_hours: string | null;
  booking_note?: string;
}
