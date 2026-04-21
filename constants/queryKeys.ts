export const queryKeys = {
  matches: {
    all: ['matches'] as const,
    feed: (cityId: string, sportId: string) =>
      ['matches', 'feed', cityId, sportId] as const,
    detail: (matchId: string) => ['matches', matchId] as const,
  },
  messages: {
    byMatch: (matchId: string) => ['messages', matchId] as const,
  },
  grounds: {
    all: ['grounds'] as const,
    byCity: (cityId: string) => ['grounds', cityId] as const,
  },
  users: {
    me: ['users', 'me'] as const,
    detail: (userId: string) => ['users', userId] as const,
  },
};
