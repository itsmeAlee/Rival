import React, { useEffect, useRef } from 'react';
import { useNetworkStore } from '../stores/networkStore';

/**
 * RealtimeProvider:
 * 1. Manages global Appwrite Realtime connection lifecycle
 * 2. Reconnects automatically when connectivity is restored
 * 3. Cleans up all subscriptions on unmount
 *
 * Actual subscription logic will be added in Phase 4.
 * For now this component just manages the lifecycle framework.
 */
export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const isOnline = useNetworkStore((s) => s.isOnline);
  const wasOnlineRef = useRef(isOnline);

  useEffect(() => {
    if (isOnline && !wasOnlineRef.current) {
      // Connection restored — reconnect Realtime subscriptions
      // TODO: Phase 4 — re-establish all active subscriptions
    }

    if (!isOnline && wasOnlineRef.current) {
      // Gone offline — subscriptions will auto-disconnect
      // TODO: Phase 4 — handle graceful disconnection
    }

    wasOnlineRef.current = isOnline;
  }, [isOnline]);

  useEffect(() => {
    // Mount: establish initial Realtime connection
    // TODO: Phase 4 — subscribe to global channels

    return () => {
      // Unmount: clean up all subscriptions
      // TODO: Phase 4 — call unsubscribe on all active subscriptions
    };
  }, []);

  return <>{children}</>;
}
