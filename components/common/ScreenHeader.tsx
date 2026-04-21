import React from 'react';
import { View, Text } from 'react-native';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
}

/**
 * Reusable screen header component.
 */
export function ScreenHeader({ title, subtitle }: ScreenHeaderProps) {
  return (
    <View className="px-4 pt-2 pb-4">
      <Text className="text-2xl font-bold text-text-primary">{title}</Text>
      {subtitle && (
        <Text className="text-sm text-text-secondary mt-1">{subtitle}</Text>
      )}
    </View>
  );
}
