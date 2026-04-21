import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Mail } from 'lucide-react-native';

import { useAuth } from '../../hooks/useAuth';
import { useAuthStore } from '../../stores/authStore';

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 45; // seconds

export default function VerifyOTPScreen() {
  const router = useRouter();
  const { verifyOTP, resendOTP } = useAuth();
  const pendingRegistration = useAuthStore((s) => s.pendingRegistration);

  // OTP input state — array of 6 single characters
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const inputRefs = useRef<(TextInput | null)[]>([]);

  // UI state
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState('');
  const [resendMessage, setResendMessage] = useState('');
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN);

  // ---------------------------------------------------------------------------
  // Guard: redirect if no pending registration
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (!pendingRegistration) {
      router.replace('/(auth)/register');
    }
  }, [pendingRegistration, router]);

  // ---------------------------------------------------------------------------
  // Cooldown timer for resend
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (cooldown <= 0) return;

    const interval = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [cooldown]);

  // ---------------------------------------------------------------------------
  // Handle digit input
  // ---------------------------------------------------------------------------
  const handleChange = useCallback(
    (text: string, index: number) => {
      // Only accept digits
      const digit = text.replace(/[^0-9]/g, '');

      if (!digit) {
        // Cleared the field
        setDigits((prev) => {
          const next = [...prev];
          next[index] = '';
          return next;
        });
        return;
      }

      // Handle paste: user pasted a full OTP
      if (digit.length > 1) {
        const pastedDigits = digit.slice(0, OTP_LENGTH).split('');
        setDigits((prev) => {
          const next = [...prev];
          pastedDigits.forEach((d, i) => {
            if (index + i < OTP_LENGTH) {
              next[index + i] = d;
            }
          });
          return next;
        });
        // Focus the next empty box or the last one
        const targetIndex = Math.min(
          index + pastedDigits.length,
          OTP_LENGTH - 1,
        );
        inputRefs.current[targetIndex]?.focus();
        return;
      }

      // Single digit entered
      setDigits((prev) => {
        const next = [...prev];
        next[index] = digit;
        return next;
      });
      setError('');

      // Auto-advance to next input
      if (index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [],
  );

  // Handle backspace on empty input → focus previous
  const handleKeyPress = useCallback(
    (e: { nativeEvent: { key: string } }, index: number) => {
      if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
        // Clear the previous field and focus it
        setDigits((prev) => {
          const next = [...prev];
          next[index - 1] = '';
          return next;
        });
        inputRefs.current[index - 1]?.focus();
      }
    },
    [digits],
  );

  // ---------------------------------------------------------------------------
  // Auto-submit when all 6 digits are filled
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const otp = digits.join('');
    if (otp.length === OTP_LENGTH && /^[0-9]{6}$/.test(otp) && !isVerifying) {
      handleVerify(otp);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [digits]);

  // ---------------------------------------------------------------------------
  // Verify OTP
  // ---------------------------------------------------------------------------
  const handleVerify = async (otp?: string) => {
    const code = otp || digits.join('');
    if (code.length !== OTP_LENGTH) return;

    Keyboard.dismiss();
    setError('');
    setIsVerifying(true);

    const result = await verifyOTP(code);

    if (!result.success) {
      setError(result.error || 'Verification failed. Please try again.');
      // Clear inputs and re-focus first box
      setDigits(Array(OTP_LENGTH).fill(''));
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }
    // On success: root layout redirect handles navigation automatically

    setIsVerifying(false);
  };

  // ---------------------------------------------------------------------------
  // Resend OTP
  // ---------------------------------------------------------------------------
  const handleResend = async () => {
    if (cooldown > 0 || isResending) return;

    setIsResending(true);
    setError('');

    const result = await resendOTP();

    if (result.success) {
      setResendMessage('Code sent!');
      setCooldown(RESEND_COOLDOWN);
      setTimeout(() => setResendMessage(''), 2000);
    } else {
      setError(result.error || 'Could not resend code. Please try again.');
    }

    setIsResending(false);
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  if (!pendingRegistration) {
    return null; // Will redirect in useEffect
  }

  const otpComplete = digits.every((d) => d !== '');

  return (
    <SafeAreaView className="flex-1 bg-[#131313]" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <View className="flex-1 px-6">
            {/* Back button */}
            <TouchableOpacity
              onPress={() => router.back()}
              className="mt-4 w-10 h-10 items-center justify-center"
              activeOpacity={0.7}
            >
              <ArrowLeft color="#00F0FF" size={24} />
            </TouchableOpacity>

            {/* Mail icon + heading */}
            <View className="items-center mt-12 mb-10">
              <View className="w-20 h-20 rounded-full bg-[#CCFF00]/10 items-center justify-center mb-6">
                <Mail color="#CCFF00" size={36} />
              </View>
              <Text className="text-white text-[28px] font-bold text-center mb-3">
                Check your email
              </Text>
              <Text className="text-[#A0A0A0] text-[15px] text-center">
                We sent a 6-digit code to
              </Text>
              <Text className="text-white text-[15px] font-bold text-center mt-1">
                {pendingRegistration.email}
              </Text>
            </View>

            {/* OTP input boxes */}
            <View className="flex-row justify-center mb-6" style={{ gap: 10 }}>
              {digits.map((digit, index) => {
                const isFilled = digit !== '';
                const hasError = !!error;

                return (
                  <TextInput
                    key={index}
                    ref={(ref) => {
                      inputRefs.current[index] = ref;
                    }}
                    value={digit}
                    onChangeText={(text) => handleChange(text, index)}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                    keyboardType="number-pad"
                    maxLength={index === 0 ? OTP_LENGTH : 1}
                    selectTextOnFocus
                    className="text-center text-white text-[24px] font-bold"
                    style={{
                      width: 48,
                      height: 56,
                      borderRadius: 16,
                      backgroundColor: isFilled ? '#2a2a2a' : '#1a1a1a',
                      borderBottomWidth: hasError ? 2 : isFilled ? 2 : 0,
                      borderBottomColor: hasError
                        ? '#FF4C4C'
                        : isFilled
                          ? '#CCFF00'
                          : 'transparent',
                    }}
                    selectionColor="#CCFF00"
                    caretHidden
                  />
                );
              })}
            </View>

            {/* Error message */}
            {error ? (
              <Text className="text-[#FF4C4C] text-[13px] text-center mb-4">
                {error}
              </Text>
            ) : null}

            {/* Verify button */}
            <TouchableOpacity
              onPress={() => handleVerify()}
              disabled={!otpComplete || isVerifying}
              activeOpacity={0.85}
              className="w-full h-[54px] rounded-[24px] items-center justify-center mb-6"
              style={{
                backgroundColor:
                  otpComplete && !isVerifying ? '#CCFF00' : '#1a1a1a',
                opacity: otpComplete && !isVerifying ? 1 : 0.5,
              }}
            >
              {isVerifying ? (
                <ActivityIndicator color="#131313" size="small" />
              ) : (
                <Text
                  className="font-bold text-[16px]"
                  style={{
                    color: otpComplete ? '#131313' : '#A0A0A0',
                  }}
                >
                  Verify
                </Text>
              )}
            </TouchableOpacity>

            {/* Resend section */}
            <View className="items-center">
              {resendMessage ? (
                <Text className="text-[#CCFF00] text-[14px] font-medium">
                  {resendMessage}
                </Text>
              ) : (
                <View className="flex-row items-center">
                  <Text className="text-[#A0A0A0] text-[14px]">
                    Didn't receive it?{' '}
                  </Text>
                  {cooldown > 0 ? (
                    <Text className="text-[#A0A0A0] text-[14px]">
                      Resend in {cooldown}s
                    </Text>
                  ) : (
                    <TouchableOpacity
                      onPress={handleResend}
                      disabled={isResending}
                      activeOpacity={0.7}
                    >
                      {isResending ? (
                        <ActivityIndicator color="#00F0FF" size="small" />
                      ) : (
                        <Text className="text-[#00F0FF] text-[14px] font-medium">
                          Resend Code
                        </Text>
                      )}
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
