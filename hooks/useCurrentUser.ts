import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../constants/queryKeys';
import { getCurrentUser } from '../lib/appwrite/auth';
import { useAuthStore } from '../stores/authStore';
import { APP_CONFIG } from '../constants/config';
import type { User } from '../types/user';

/**
 * Fetches and caches the current user's profile document via React Query.
 *
 * - Query key: queryKeys.users.me
 * - Query function: getCurrentUser() from the auth service
 * - staleTime: 5 minutes (APP_CONFIG.STALE_TIME)
 * - Only enabled when the user is authenticated
 * - Returns the userDoc directly (not the full account object)
 */
export function useCurrentUser() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery<User | null>({
    queryKey: queryKeys.users.me,
    queryFn: async (): Promise<User | null> => {
      const result = await getCurrentUser();
      return result?.userDoc ?? null;
    },
    staleTime: APP_CONFIG.STALE_TIME,
    enabled: isAuthenticated,
  });
}
