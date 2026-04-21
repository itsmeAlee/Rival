import React from 'react';
import { View, Text } from 'react-native';

interface SkillBadgeProps {
  level: 'casual' | 'competitive' | 'open';
}

/**
 * SkillBadge component stub.
 * Displays skill level as a colored badge.
 */
export function SkillBadge({ level }: SkillBadgeProps) {
  return (
    <View className="px-2 py-1 rounded-full bg-primary/20">
      <Text className="text-xs text-primary font-semibold capitalize">
        {level}
      </Text>
    </View>
  );
}
