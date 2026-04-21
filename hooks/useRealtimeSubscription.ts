import { useEffect, useRef } from 'react';
import { subscribeToMatchFeed, subscribeToMatch } from '../lib/realtime/subscriptions';
import type { Match } from '../types/match';
import { useNetworkStore } from '../stores/networkStore';

/**
 * useRealtimeMatchFeed(onUpdate: () => void):
 * - Subscribes to subscribeToMatchFeed on mount
 * - On any realtime event: calls onUpdate() — the feed screen uses this to call refetch()
 * - Reads isOnline from networkStore — pauses when offline
 * - Re-subscribes automatically when isOnline becomes true again
 * - Cleans up subscription on unmount
 * - Uses useEffect with isOnline in the dependency array
 */
export function useRealtimeMatchFeed(onUpdate: () => void) {
  const isOnline = useNetworkStore((state) => state.isOnline);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    // If online, establish subscription
    if (isOnline) {
      unsubscribeRef.current = subscribeToMatchFeed(() => {
        onUpdate();
      });
    } else {
      // If offline, clean up existing subscription
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    }

    // Cleanup on unmount
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [isOnline, onUpdate]);
}

/**
 * useRealtimeMatchDetail(matchId: string, onUpdate: (match: MatchDocument) => void):
 * - Subscribes to subscribeToMatch(matchId) on mount
 * - On update: calls onUpdate with the updated match
 * - Same offline pause and resume logic
 * - Cleans up on unmount
 * - Re-subscribes if matchId changes
 */
export function useRealtimeMatchDetail(matchId: string, onUpdate: (match: Match) => void) {
  const isOnline = useNetworkStore((state) => state.isOnline);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!matchId) return;

    if (isOnline) {
      unsubscribeRef.current = subscribeToMatch(matchId, (match) => {
        onUpdate(match);
      });
    } else {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    }

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [matchId, isOnline, onUpdate]);
}
