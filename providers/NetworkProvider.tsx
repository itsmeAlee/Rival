import React, { useEffect } from 'react';
import { useNetworkStatus } from '../lib/offline/networkMonitor';
import { useNetworkStore } from '../stores/networkStore';
import { OfflineBanner } from '../components/common/OfflineBanner';

/**
 * NetworkProvider:
 * 1. Listens to NetInfo via useNetworkStatus hook
 * 2. Syncs connectivity state to the Zustand networkStore
 * 3. Renders OfflineBanner at the top when offline
 * 4. Wraps children so it sits at the root of the app
 */
export function NetworkProvider({ children }: { children: React.ReactNode }) {
  const { isOnline } = useNetworkStatus();
  const setOnline = useNetworkStore((s) => s.setOnline);

  useEffect(() => {
    setOnline(isOnline);
  }, [isOnline, setOnline]);

  return (
    <>
      <OfflineBanner />
      {children}
    </>
  );
}
