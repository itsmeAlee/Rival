import React, { useState } from 'react';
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
} from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react-native';

import { loginSchema, type LoginFormData } from '../../lib/validations/authSchemas';
import { useAuth } from '../../hooks/useAuth';
import { useNetworkStore } from '../../stores/networkStore';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

export default function LoginScreen() {
  const { login } = useAuth();
  const isOnline = useNetworkStore((state) => state.isOnline);

  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    Keyboard.dismiss();
    setSubmitError('');

    if (!isOnline) {
      setSubmitError("You're offline. Please check your connection.");
      return;
    }

    const result = await login(data.email.trim(), data.password);
    if (!result.success) {
      setSubmitError(result.error || 'Something went wrong. Please try again.');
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
              paddingBottom: 32,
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
                  Find your next match.
                </Text>
              </View>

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

              {submitError ? (
                <View className="bg-[#FF4C4C]/10 rounded-2xl p-3 mb-4">
                  <Text className="text-[#FF4C4C] text-[12px]">
                    {submitError}
                  </Text>
                </View>
              ) : null}

              <Button
                title="Login"
                onPress={handleSubmit(onSubmit)}
                isLoading={isSubmitting}
                variant="primary"
                className="mb-6"
              />

              <View className="flex-row items-center justify-center">
                <Text className="text-[15px] text-[#A0A0A0]">
                  Don't have an account?
                </Text>
                <Link href="/(auth)/register" asChild>
                  <Pressable>
                    <Text className="ml-1 text-[15px] font-medium text-[#00F0FF]">
                      Create an Account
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
