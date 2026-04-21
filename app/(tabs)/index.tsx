import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * Feed screen (home tab) — displays live match challenges.
 * Full implementation in Phase 3.
 */
export default function FeedScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-3xl font-bold text-[#CCFF00] mb-2">
          ⚽ Rival
        </Text>
        <Text className="text-text-secondary text-center text-base">
          Your match feed will appear here.
        </Text>
        <View className="mt-6 bg-surface rounded-2xl px-6 py-4">
          <Text className="text-primary font-semibold text-sm">
            Phase 3 — Match Feed & Creation
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
