import React from 'react';
import { View, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * Match Chat screen stub.
 * Full implementation in Phase 4.
 */
export default function MatchChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-2xl font-bold text-text-primary mb-2">
          Match Chat
        </Text>
        <Text className="text-text-secondary text-center">
          Chat for Match ID: {id} — Phase 4
        </Text>
      </View>
    </SafeAreaView>
  );
}
