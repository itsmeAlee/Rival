import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * Create Match screen stub.
 * Full implementation in Phase 3.
 */
export default function CreateScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-2xl font-bold text-text-primary mb-2">
          Create Match
        </Text>
        <Text className="text-text-secondary text-center">
          Post a new match challenge — Phase 3.
        </Text>
      </View>
    </SafeAreaView>
  );
}
