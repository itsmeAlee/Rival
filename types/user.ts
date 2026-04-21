import { Models } from 'react-native-appwrite';

export interface User extends Models.Document {
  auth_user_id: string;
  username: string;
  display_name: string;
  phone_number: string;
  avatar_url: string;
  city_id: string;
  reputation_score: number;
  total_matches: number;
  matches_cancelled: number;
  matches_completed: number;
  preferred_sports: string[];
  whatsapp_number: string | null;
}
