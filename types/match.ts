import { Models } from 'react-native-appwrite';

export type SkillLevel = 'casual' | 'competitive' | 'open';
export type CostSplitType = '50_50' | 'loser_pays' | 'host_pays' | 'challenger_pays';
export type MatchStatus = 'open' | 'accepted' | 'confirmed' | 'cancelled';

export interface MatchDocument extends Models.Document {
  sport_id: string;
  city_id: string;
  ground_id: string;
  host_user_id: string;
  challenger_user_id: string | null;
  match_date: string;
  match_time: string;
  skill_level: SkillLevel;
  cost_split_type: CostSplitType;
  total_cost: number;
  price_per_hour: number;
  status: MatchStatus;
  cancellation_reason: string | null;
  cancelled_by: string | null;
  notes: string;
}
