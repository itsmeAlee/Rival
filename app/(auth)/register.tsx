import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  TouchableOpacity,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react-native';

import {
  registerSchema,
  type RegisterFormData,
} from '../../lib/validations/authSchemas';
import { checkUsernameAvailable } from '../../lib/appwrite/auth';
import { useAuth } from '../../hooks/useAuth';
import { useNetworkStore } from '../../stores/networkStore';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

type UsernameStatus = 'idle' | 'checking' | 'available' | 'taken';

export default function RegisterScreen() {
  const router = useRouter();
  const { initiateRegistration } = useAuth();
  const isOnline = useNetworkStore((state) => state.isOnline);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Username availability state
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>('idle');
  const usernameCheckTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
    control,
    handleSubmit,
    watch,
    setError,
    clearErrors,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      display_name: '',
      username: '',
      email: '',
      password: '',
      confirm_password: '',
      whatsapp_number: '',
    },
  });

  const passwordValue = watch('password');

  // ---------------------------------------------------------------------------
  // Username availability check (debounced)
  // ---------------------------------------------------------------------------
  const checkUsername = useCallback(
    (username: string) => {
      // Clear previous timer
      if (usernameCheckTimer.current) {
        clearTimeout(usernameCheckTimer.current);
      }

      // Reset if too short or invalid
      if (!username || username.length < 3) {
        setUsernameStatus('idle');
        return;
      }

      // Must pass regex before checking
      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        setUsernameStatus('idle');
        return;
      }

      setUsernameStatus('checking');

      usernameCheckTimer.current = setTimeout(async () => {
        try {
          const available = await checkUsernameAvailable(username);
          setUsernameStatus(available ? 'available' : 'taken');
        } catch {
          // On error, reset to idle — form validation will still run
          setUsernameStatus('idle');
        }
      }, 600);
    },
    [],
  );

  // ---------------------------------------------------------------------------
  // Confirm password blur handler
  // ---------------------------------------------------------------------------
  const handleConfirmPasswordBlur = (
    confirmPassword: string,
    onBlur: () => void,
  ) => {
    onBlur();

    if (!confirmPassword) {
      void trigger('confirm_password');
      return;
    }

    if (confirmPassword !== passwordValue) {
      setError('confirm_password', {
        type: 'manual',
        message: 'Passwords do not match',
      });
      return;
    }

    clearErrors('confirm_password');
  };

  // ---------------------------------------------------------------------------
  // Form submit → initiate registration → navigate to OTP
  // ---------------------------------------------------------------------------
  const onSubmit = async (data: RegisterFormData) => {
    Keyboard.dismiss();
    setSubmitError('');

    if (!isOnline) {
      setSubmitError("You're offline. Please check your connection.");
      return;
    }

    // Block if username is known to be taken
    if (usernameStatus === 'taken') {
      setSubmitError('This username is already taken. Please choose another.');
      return;
    }

    const result = await initiateRegistration(data);

    if (!result.success) {
      setSubmitError(result.error || 'Something went wrong. Please try again.');
      return;
    }

    // Navigate to OTP verification screen
    router.push('/(auth)/verify-otp');
  };

  // ---------------------------------------------------------------------------
  // Username status indicator
  // ---------------------------------------------------------------------------
  const renderUsernameStatus = () => {
    switch (usernameStatus) {
      case 'checking':
        return (
          <View className="flex-row items-center mt-1">
            <ActivityIndicator color="#A0A0A0" size={12} />
            <Text className="text-[#A0A0A0] text-[12px] ml-1">
              Checking availability...
            </Text>
          </View>
        );
      case 'available':
        return (
          <View className="flex-row items-center mt-1">
            <CheckCircle color="#CCFF00" size={14} />
            <Text className="text-[#A0A0A0] text-[12px] ml-1">
              Username available
            </Text>
          </View>
        );
      case 'taken':
        return (
          <View className="flex-row items-center mt-1">
            <XCircle color="#FF4C4C" size={14} />
            <Text className="text-[#FF4C4C] text-[12px] ml-1">
              Username already taken
            </Text>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#131313]" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ScrollView
            className="flex-1"
            contentContainerStyle={{
              flexGrow: 1,
              paddingHorizontal: 24,
              paddingBottom: 24,
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="flex-1 pt-16">
              <View className="mb-10 items-center">
                <Text className="text-[40px] font-black italic uppercase leading-none text-[#CCFF00] tracking-[-1.2px]">
                  Rival
                </Text>
                <Text className="mt-3 text-[15px] text-[#A0A0A0]">
                  Join the game.
                </Text>
              </View>

              {/* Display Name */}
              <Controller
                control={control}
                name="display_name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Name"
                    placeholder="Your name or team name"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.display_name?.message}
                  />
                )}
              />

              {/* Username */}
              <Controller
                control={control}
                name="username"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View className="mb-4">
                    <Input
                      label="Username"
                      placeholder="@yourhandle"
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={value}
                      onChangeText={(text) => {
                        const lowered = text.toLowerCase();
                        onChange(lowered);
                        checkUsername(lowered);
                      }}
                      onBlur={() => {
                        onBlur();
                        if (value && value.length >= 3) {
                          checkUsername(value);
                        }
                      }}
                      error={errors.username?.message}
                      helperText={
                        errors.username?.message
                          ? undefined
                          : 'Only letters, numbers and underscores'
                      }
                    />
                    {!errors.username?.message && renderUsernameStatus()}
                  </View>
                )}
              />

              {/* Email */}
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Email"
                    placeholder="you@example.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.email?.message}
                  />
                )}
              />

              {/* Password */}
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Password"
                    placeholder="••••••••"
                    secureTextEntry={!showPassword}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.password?.message}
                    rightIcon={
                      <TouchableOpacity
                        onPress={() => setShowPassword((prev) => !prev)}
                        className="p-1"
                      >
                        {showPassword ? (
                          <EyeOff color="#A0A0A0" size={20} />
                        ) : (
                          <Eye color="#A0A0A0" size={20} />
                        )}
                      </TouchableOpacity>
                    }
                  />
                )}
              />

              {/* Confirm Password */}
              <Controller
                control={control}
                name="confirm_password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Confirm Password"
                    placeholder="••••••••"
                    secureTextEntry={!showConfirmPassword}
                    value={value}
                    onChangeText={onChange}
                    onBlur={() =>
                      handleConfirmPasswordBlur(value ?? '', onBlur)
                    }
                    error={errors.confirm_password?.message}
                    rightIcon={
                      <TouchableOpacity
                        onPress={() =>
                          setShowConfirmPassword((prev) => !prev)
                        }
                        className="p-1"
                      >
                        {showConfirmPassword ? (
                          <EyeOff color="#A0A0A0" size={20} />
                        ) : (
                          <Eye color="#A0A0A0" size={20} />
                        )}
                      </TouchableOpacity>
                    }
                  />
                )}
              />

              {/* WhatsApp Number */}
              <Controller
                control={control}
                name="whatsapp_number"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="WhatsApp Number"
                    placeholder="+92 3XX XXXXXXX"
                    keyboardType="phone-pad"
                    value={value || ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.whatsapp_number?.message}
                    helperText="Optional — used so opponents can reach you"
                  />
                )}
              />

              {/* Error banner */}
              {submitError ? (
                <View className="bg-[#FF4C4C]/10 rounded-2xl p-3 mb-4">
                  <Text className="text-[#FF4C4C] text-[12px]">
                    {submitError}
                  </Text>
                </View>
              ) : null}

              {/* Submit button */}
              <Button
                title="Create Account"
                onPress={handleSubmit(onSubmit)}
                isLoading={isSubmitting}
                disabled={usernameStatus === 'taken'}
                variant="primary"
                className="mb-6"
              />

              {/* Link to login */}
              <View className="flex-row items-center justify-center pb-8">
                <Text className="text-[15px] text-[#A0A0A0]">
                  Already have an account?
                </Text>
                <Link href="/(auth)/login" asChild>
                  <Pressable>
                    <Text className="ml-1 text-[15px] font-medium text-[#00F0FF]">
                      Login
                    </Text>
                  </Pressable>
                </Link>
              </View>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
