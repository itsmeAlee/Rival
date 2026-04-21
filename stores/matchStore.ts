import { create } from 'zustand';
import type { MatchDocument } from '../types/match';

interface MatchState {
  selectedMatch: MatchDocument | null;
  feedFilters: {
    cityId: string;
    sportId: string;
  };
  setSelectedMatch: (match: MatchDocument | null) => void;
  setFeedFilters: (cityId: string, sportId: string) => void;
}

export const useMatchStore = create<MatchState>((set) => ({
  selectedMatch: null,
  feedFilters: {
    cityId: '',
    sportId: '',
  },
  setSelectedMatch: (match) => set({ selectedMatch: match }),
  setFeedFilters: (cityId, sportId) =>
    set({ feedFilters: { cityId, sportId } }),
}));
