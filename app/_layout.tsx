import React, { useEffect, useState } from 'react';
import { Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryProvider } from '../providers/QueryProvider';
import { NetworkProvider } from '../providers/NetworkProvider';
import { RealtimeProvider } from '../providers/RealtimeProvider';
import { useAuth } from '../hooks/useAuth';
import { useAuthStore } from '../stores/authStore';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import '../global.css';

/**
 * Root layout:
 * 1. Restores session from Appwrite on mount via useAuth.restoreSession()
 * 2. Redirects to auth or tabs based on restored session
 * 3. Guards unauthenticated route access after load
 * 4. Wraps app in providers: QueryProvider → NetworkProvider → RealtimeProvider
 */
let hasRestoredSession = false;

function RootLayoutNav() {
  const segments = useSegments();
  const router = useRouter();
  const {
    isAuthenticated,
    hasCompletedProfile,
    hasSkippedProfileSetup,
    restoreSession,
  } = useAuth();
  const [isRestoring, setIsRestoring] = useState(!hasRestoredSession);

  // On mount: attempt to restore an existing Appwrite session exclusively once
  useEffect(() => {
    if (hasRestoredSession) return;

    const restore = async () => {
      setIsRestoring(true);
      try {
        const restored = await restoreSession();

        if (restored) {
          const authState = useAuthStore.getState();
          if (
            authState.hasCompletedProfile
            || authState.hasSkippedProfileSetup
          ) {
            router.replace('/(tabs)/');
          } else {
            router.replace('/(auth)/profile-setup');
          }
        } else {
          router.replace('/(auth)/login');
        }
      } catch (error) {
        console.error('Root layout session restore failed:', error);
        router.replace('/(auth)/login');
      } finally {
        setIsRestoring(false);
        hasRestoredSession = true;
      }
    };

    restore();
  }, [restoreSession, router]);

  // Route guard: redirect on auth state changes after initial restore
  useEffect(() => {
    if (isRestoring) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inTabsGroup = segments[0] === '(tabs)';
    const isProfileSetupRoute =
      inAuthGroup && segments[segments.length - 1] === 'profile-setup';

    if (!isAuthenticated) {
      if (!inAuthGroup) {
        router.replace('/(auth)/login');
      }
      return;
    }

    if (hasCompletedProfile || hasSkippedProfileSetup) {
      if (inAuthGroup) {
        router.replace('/(tabs)/');
      }
      return;
    }

    if (!isProfileSetupRoute && (inTabsGroup || !inAuthGroup)) {
      router.replace('/(auth)/profile-setup');
    }
  }, [
    hasCompletedProfile,
    hasSkippedProfileSetup,
    isAuthenticated,
    segments,
    isRestoring,
    router,
  ]);

  // Show spinner until session check completes — prevents screen flash
  if (isRestoring) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <>
      <StatusBar style="light" />
      <Slot />
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryProvider>
        <NetworkProvider>
          <RealtimeProvider>
            <RootLayoutNav />
          </RealtimeProvider>
        </NetworkProvider>
      </QueryProvider>
    </SafeAreaProvider>
  );
}
