import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../constants/queryKeys';
import { getAllGrounds, getGroundById } from '../lib/appwrite/grounds';

// ---------------------------------------------------------------------------
// useGrounds — all active grounds
// ---------------------------------------------------------------------------

export function useGrounds() {
  const { data: grounds, isLoading, isError } = useQuery({
    queryKey: queryKeys.grounds.all,
    queryFn: getAllGrounds,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  return { grounds, isLoading, isError };
}

// ---------------------------------------------------------------------------
// useGroundDetail — single ground by ID
// ---------------------------------------------------------------------------

export function useGroundDetail(groundId: string) {
  const { data: ground, isLoading, isError } = useQuery({
    queryKey: ['grounds', groundId],
    queryFn: () => getGroundById(groundId),
    staleTime: 10 * 60 * 1000, // 10 minutes
    enabled: !!groundId,
  });

  return { ground, isLoading, isError };
}
