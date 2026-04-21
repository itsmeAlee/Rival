import { useEffect, useRef } from 'react';
import { subscribeToMatchFeed, subscribeToMatch } from '../lib/realtime/subscriptions';
import type { MatchDocument } from '../types/match';
import { useNetworkStore } from '../stores/networkStore';

/**
 * useRealtimeMatchFeed(onUpdate: () => void):
 * - Subscribes to subscribeToMatchFeed on mount
 * - On any realtime event: calls onUpdate() — the feed screen uses this to call refetch()
 * - Reads isOnline from networkStore — pauses when offline
 * - Re-subscribes automatically when isOnline becomes true again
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
      // If offline, cleanup existing subscription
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
  }, [isOnline, onUpdate]);
}

/**
 * useRealtimeMatchDetail(matchId: string, onUpdate: (match: MatchDocument) => void):
 * - Subscribes to subscribeToMatch(matchId) on mount
 * - On update: calls onUpdate with the updated match
 * - Same offline pause and resume logic
 * - Cleans up on unmount
 */
export function useRealtimeMatchDetail(matchId: string, onUpdate: (match: MatchDocument) => void) {
  const isOnline = useNetworkStore((state) => state.isOnline);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!matchId) return;

    if (isOnline) {
      unsubscribeRef.current = subscribeToMatch(matchId, (match) => {
        onUpdate(match as MatchDocument);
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
  }, [isOnline, matchId, onUpdate]);
}
