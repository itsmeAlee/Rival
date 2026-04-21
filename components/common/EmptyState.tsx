import React from 'react';
import { View, Text } from 'react-native';

interface EmptyStateProps {
  title: string;
  message: string;
}

/**
 * Empty state placeholder for lists with no data.
 */
export function EmptyState({ title, message }: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-8 py-16">
      <Text className="text-xl font-semibold text-text-primary mb-2">
        {title}
      </Text>
      <Text className="text-sm text-text-secondary text-center">
        {message}
      </Text>
    </View>
  );
}
