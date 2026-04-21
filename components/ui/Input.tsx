import React, { useState } from 'react';
import { TextInput, View, Text } from 'react-native';

interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  error?: string;
  helperText?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  rightIcon?: React.ReactNode;
}

/**
 * Reusable text input component aligned with The Kinetic Pitch design system.
 */
export function Input({
  label,
  placeholder,
  value,
  onChangeText,
  onFocus,
  onBlur,
  error,
  helperText,
  secureTextEntry,
  keyboardType = 'default',
  autoCapitalize = 'none',
  autoCorrect = false,
  rightIcon,
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const containerClassName = [
    'h-14 rounded-2xl px-4 flex-row items-center',
    isFocused || !!error ? 'bg-[#2a2a2a]' : 'bg-[#1a1a1a]',
  ].join(' ');

  return (
    <View className="mb-4">
      {label && (
        <Text
          className="text-[13px] font-medium uppercase tracking-[2px] mb-1"
          style={{ color: isFocused ? '#CCFF00' : '#A0A0A0' }}
        >
          {label}
        </Text>
      )}
      <View
        className={containerClassName}
        style={
          error
            ? {
                borderBottomColor: '#FF4C4C',
                borderBottomWidth: 1,
              }
            : undefined
        }
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#A0A0A0"
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          onFocus={() => {
            setIsFocused(true);
            onFocus?.();
          }}
          onBlur={() => {
            setIsFocused(false);
            if (onBlur) onBlur();
          }}
          className="flex-1 text-[15px] text-white py-0"
          selectionColor="#CCFF00"
        />
        {rightIcon && (
          <View className="ml-3 justify-center">
            {rightIcon}
          </View>
        )}
      </View>
      {error && (
        <Text className="text-[#FF4C4C] text-[12px] mt-1">
          {error}
        </Text>
      )}
      {helperText && (
        <Text className="text-[#A0A0A0] text-[12px] mt-1">
          {helperText}
        </Text>
      )}
    </View>
  );
}
