import React from 'react';
import { View, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * Match Detail screen stub.
 * Full implementation in Phase 3.
 */
export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-2xl font-bold text-text-primary mb-2">
          Match Details
        </Text>
        <Text className="text-text-secondary text-center">
          Match ID: {id} — Phase 3
        </Text>
      </View>
    </SafeAreaView>
  );
}
