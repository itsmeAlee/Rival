import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, View } from 'react-native';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  loading?: boolean;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * Reusable button aligned with The Kinetic Pitch design system.
 */
export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  isLoading = false,
  disabled = false,
  className,
}: ButtonProps) {
  const isButtonLoading = loading || isLoading;
  const isDisabled = disabled || isButtonLoading;

  const variantClassName = {
    primary: 'bg-[#CCFF00]',
    secondary: 'bg-[#353534]',
    ghost: 'bg-transparent',
  }[variant];

  const textClassName = {
    primary: 'text-[#131313] font-bold text-[16px]',
    secondary: 'text-white font-bold text-[16px]',
    ghost: 'text-[#00F0FF] font-medium text-[15px]',
  }[variant];

  const spinnerColor = {
    primary: '#131313',
    secondary: '#FFFFFF',
    ghost: '#00F0FF',
  }[variant];

  const composedClassName = [
    'w-full h-[54px] rounded-[24px] items-center justify-center flex-row overflow-hidden',
    variantClassName,
    isDisabled ? 'opacity-50' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={variant === 'ghost' ? 0.7 : 0.85}
      className={composedClassName}
      style={
        variant === 'primary'
          ? {
              borderColor: '#c3f400',
              borderWidth: 1,
            }
          : undefined
      }
    >
      {variant === 'primary' ? (
        <View
          pointerEvents="none"
          className="absolute inset-0 rounded-[24px] bg-[#c3f400]/20"
        />
      ) : null}

      {isButtonLoading ? (
        <ActivityIndicator color={spinnerColor} size="small" />
      ) : (
        <Text className={textClassName}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}
