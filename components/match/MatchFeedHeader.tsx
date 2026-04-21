import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { useAuthStore } from '../../stores/authStore';

/**
 * MatchFeedHeader component stub.
 * Shows city, sport filter, and feed title.
 * Full implementation in Phase 3.
 */
export function MatchFeedHeader() {
  const router = useRouter();
  const hasCompletedProfile = useAuthStore((state) => state.hasCompletedProfile);

  return (
    <View className="px-4 py-3">
      {!hasCompletedProfile ? (
        <Pressable
          onPress={() => router.push('/(auth)/profile-setup')}
          className="mb-3 flex-row items-center justify-between rounded-2xl bg-[#F59E0B]/15 px-3 py-3"
          accessibilityRole="button"
          accessibilityLabel="Add your WhatsApp number"
        >
          <Text className="mr-3 flex-1 text-[12px] font-medium text-[#F59E0B]">
            Add your WhatsApp number to unlock team coordination
          </Text>
          <ArrowRight size={16} color="#F59E0B" />
        </Pressable>
      ) : null}

      <Text className="text-text-primary text-lg font-bold">
        MatchFeedHeader — Phase 3
      </Text>
    </View>
  );
}
