import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../constants/queryKeys';
import { MVP_CITY_ID, MVP_SPORT_ID } from '../constants/mvp';
import {
  getOpenMatches,
  getMatchById,
  getMyMatches,
  getUserByAuthId,
  createMatch,
  acceptMatch,
  cancelMatch,
  type CreateMatchInput,
} from '../lib/appwrite/matches';
import { useAuthStore } from '../stores/authStore';

// ---------------------------------------------------------------------------
// useOpenMatches — live match feed
// ---------------------------------------------------------------------------

export function useOpenMatches() {
  const { data: matches, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.matches.feed(MVP_CITY_ID, MVP_SPORT_ID),
    queryFn: getOpenMatches,
    staleTime: 30 * 1000, // 30 seconds
  });

  return { matches, isLoading, isError, refetch };
}

// ---------------------------------------------------------------------------
// useMatchDetail — single match view
// ---------------------------------------------------------------------------

export function useMatchDetail(matchId: string) {
  const { data: match, isLoading, isError } = useQuery({
    queryKey: queryKeys.matches.detail(matchId),
    queryFn: () => getMatchById(matchId),
    staleTime: 60 * 1000, // 60 seconds
    enabled: !!matchId,
  });

  return { match, isLoading, isError };
}

// ---------------------------------------------------------------------------
// useMyMatches — current user's matches (host or challenger)
// ---------------------------------------------------------------------------

export function useMyMatches() {
  const user = useAuthStore((state) => state.user);
  const authUserId = user?.auth_user_id;

  const { data: matches, isLoading, isError } = useQuery({
    queryKey: ['matches', 'mine', authUserId],
    queryFn: () => getMyMatches(authUserId!),
    enabled: !!authUserId,
  });

  return { matches, isLoading, isError };
}

// ---------------------------------------------------------------------------
// useUserByAuthId — resolve user details from auth ID
// ---------------------------------------------------------------------------

export function useUserByAuthId(authUserId: string) {
  const { data: user, isLoading, isError } = useQuery({
    queryKey: queryKeys.users.detail(authUserId),
    queryFn: () => getUserByAuthId(authUserId),
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!authUserId,
  });

  return { user, isLoading, isError };
}

// ---------------------------------------------------------------------------
// useCreateMatch
// ---------------------------------------------------------------------------

export function useCreateMatch() {
  const queryClient = useQueryClient();

  const {
    mutateAsync: createMatchMutation,
    isPending,
    error,
  } = useMutation({
    mutationFn: (data: CreateMatchInput) => createMatch(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.matches.feed(MVP_CITY_ID, MVP_SPORT_ID),
      });
    },
  });

  return { mutate: createMatchMutation, isPending, error };
}

// ---------------------------------------------------------------------------
// useAcceptMatch
// ---------------------------------------------------------------------------

export function useAcceptMatch() {
  const queryClient = useQueryClient();

  const {
    mutateAsync: acceptMatchMutation,
    isPending,
    error,
  } = useMutation({
    mutationFn: (matchId: string) => acceptMatch(matchId),
    onSuccess: (_data, matchId) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.matches.feed(MVP_CITY_ID, MVP_SPORT_ID),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.matches.detail(matchId),
      });
    },
  });

  return { mutate: acceptMatchMutation, isPending, error };
}

// ---------------------------------------------------------------------------
// useCancelMatch
// ---------------------------------------------------------------------------

export function useCancelMatch() {
  const queryClient = useQueryClient();

  const {
    mutateAsync: cancelMatchMutation,
    isPending,
    error,
  } = useMutation({
    mutationFn: ({ matchId, reason }: { matchId: string; reason: string }) =>
      cancelMatch(matchId, reason),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.matches.feed(MVP_CITY_ID, MVP_SPORT_ID),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.matches.detail(variables.matchId),
      });
    },
  });

  return { mutate: cancelMatchMutation, isPending, error };
}
