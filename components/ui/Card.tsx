import React from 'react';
import { View } from 'react-native';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Reusable card container with surface background and rounded corners.
 */
export function Card({ children, className = '' }: CardProps) {
  return (
    <View className={`bg-surface rounded-2xl p-4 ${className}`}>
      {children}
    </View>
  );
}
