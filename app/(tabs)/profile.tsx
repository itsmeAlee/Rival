import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * Profile screen stub.
 * Full implementation in Phase 3.
 */
export default function ProfileScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-2xl font-bold text-text-primary mb-2">
          Profile
        </Text>
        <Text className="text-text-secondary text-center">
          Your captain profile — Phase 3.
        </Text>
      </View>
    </SafeAreaView>
  );
}
