import React from 'react';
import { View, Text } from 'react-native';

interface BadgeProps {
  label: string;
  variant?: 'default' | 'success' | 'warning' | 'danger';
}

const variantStyles = {
  default: 'bg-primary/20',
  success: 'bg-success/20',
  warning: 'bg-warning/20',
  danger: 'bg-danger/20',
};

const variantTextColors = {
  default: 'text-primary',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
};

/**
 * Small badge component for displaying status labels.
 */
export function Badge({ label, variant = 'default' }: BadgeProps) {
  return (
    <View className={`px-3 py-1 rounded-full ${variantStyles[variant]}`}>
      <Text className={`text-xs font-semibold ${variantTextColors[variant]}`}>
        {label}
      </Text>
    </View>
  );
}
