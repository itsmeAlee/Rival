import React from 'react';
import { QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { APP_CONFIG } from '../constants/config';
import { useNetworkStore } from '../stores/networkStore';

/**
 * QueryClient configured for offline-first behavior.
 * Exported so it can be used outside React components (e.g., in Realtime callbacks).
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: APP_CONFIG.STALE_TIME,
      gcTime: APP_CONFIG.GC_TIME,
      retry: (failureCount) => {
        const isOnline = useNetworkStore.getState().isOnline;
        if (!isOnline) return false;
        return failureCount < APP_CONFIG.RETRY_ONLINE;
      },
    },
  },
});

/**
 * AsyncStorage persister for React Query cache survival across app restarts.
 */
const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
});

/**
 * Provider that wraps the app with React Query + AsyncStorage persistence.
 * Use PersistQueryClientProvider instead of QueryClientProvider to prevent
 * race conditions between query mounting and cache restoration.
 */
export function QueryProvider({ children }: { children: React.ReactNode }) {
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister: asyncStoragePersister }}
    >
      {children}
    </PersistQueryClientProvider>
  );
}
