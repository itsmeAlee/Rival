import { Models } from 'react-native-appwrite';

export type MessageType = 'text' | 'system' | 'whatsapp_bridge';

export interface Message extends Models.Document {
  match_id: string;
  sender_id: string;
  content: string;
  message_type: MessageType;
  is_read: boolean;
}

// Additional types used by Sports and Cities collections

export interface City extends Models.Document {
  name: string;
  province: string;
  country: string;
  is_active: boolean;
  latitude: number;
  longitude: number;
}

export interface Sport extends Models.Document {
  name: string;
  icon_url: string;
  is_team_sport: boolean;
  min_players: number;
  max_players: number;
  is_active: boolean;
}
