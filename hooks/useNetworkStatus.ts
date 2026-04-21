import { useNetworkStore } from '../stores/networkStore';

/**
 * useNetworkStatus hook — thin wrapper around the Zustand networkStore.
 * Returns the current isOnline status for use in components and other hooks.
 */
export function useNetworkStatus() {
  const isOnline = useNetworkStore((s) => s.isOnline);

  return {
    isOnline,
    /** True if the user was previously offline in this session */
    wasOffline: !isOnline,
  };
}
