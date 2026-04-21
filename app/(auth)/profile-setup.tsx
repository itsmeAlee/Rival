import React, { useState } from 'react';
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  Pressable,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'lucide-react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { whatsappNumberSchema } from '../../lib/validations/authSchemas';
import { useAuth } from '../../hooks/useAuth';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

const profileSetupSchema = z.object({
  whatsapp_number: whatsappNumberSchema,
});

type ProfileSetupFormData = z.infer<typeof profileSetupSchema>;

export default function ProfileSetupScreen() {
  const router = useRouter();
  const { updateUserProfile, markProfileSetupSkipped } = useAuth();

  const [avatarPreviewUri, setAvatarPreviewUri] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState('');

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileSetupFormData>({
    resolver: zodResolver(profileSetupSchema),
    defaultValues: {
      whatsapp_number: '',
    },
  });

  const pickAvatar = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        setAvatarPreviewUri(result.assets[0].uri);
      }
    } catch {
      setSubmitError('Could not open your photo library. Please try again.');
    }
  };

  const handleSkip = () => {
    markProfileSetupSkipped(true);
    router.replace('/(tabs)/');
  };

  const onSubmit = async (data: ProfileSetupFormData) => {
    Keyboard.dismiss();
    setSubmitError('');

    const whatsappNumber = data.whatsapp_number?.trim() ?? '';

    // This is a soft-gate screen: users can continue without WhatsApp and add it later.
    if (!whatsappNumber) {
      handleSkip();
      return;
    }

    const result = await updateUserProfile({
      whatsapp_number: whatsappNumber,
    });

    if (!result.success) {
      setSubmitError(result.error || 'Something went wrong. Please try again.');
      return;
    }

    markProfileSetupSkipped(false);
    router.replace('/(tabs)/');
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
            <View className="flex-1 pt-8">
              <View className="mb-10">
                <Text className="self-start rounded-full bg-[#1a1a1a] px-3 py-1 text-[12px] font-medium uppercase tracking-[1px] text-[#A0A0A0]">
                  Step 2 of 2
                </Text>

                <Text className="mt-6 text-[32px] font-black tracking-[-1px] text-white">
                  Profile Setup
                </Text>

                <Text className="mt-3 text-[18px] font-semibold text-white">
                  You&apos;re almost ready to play.
                </Text>

                <Text className="mt-2 text-[15px] leading-6 text-[#A0A0A0]">
                  Set up your profile so opponents know who they&apos;re facing.
                </Text>
              </View>

              <Pressable
                onPress={pickAvatar}
                className="mb-8 items-center"
                accessibilityRole="button"
                accessibilityLabel="Pick a profile photo"
              >
                <View className="relative">
                  <View className="h-[100px] w-[100px] items-center justify-center overflow-hidden rounded-full bg-[#1a1a1a]">
                    {avatarPreviewUri ? (
                      <Image
                        source={{ uri: avatarPreviewUri }}
                        className="h-full w-full"
                        resizeMode="cover"
                      />
                    ) : (
                      <Camera size={34} color="#A0A0A0" strokeWidth={1.8} />
                    )}
                  </View>

                  <View className="absolute -bottom-1 -right-1 h-8 w-8 items-center justify-center rounded-full bg-[#2a2a2a]">
                    <Camera size={14} color="#CCFF00" strokeWidth={2.2} />
                  </View>
                </View>

                <Text className="mt-3 text-[12px] text-[#A0A0A0]">
                  Add a profile photo
                </Text>
              </Pressable>

              <Controller
                control={control}
                name="whatsapp_number"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="WhatsApp Number"
                    placeholder="+92 3XX XXXXXXX"
                    keyboardType="phone-pad"
                    value={value || ''}
                    onChangeText={(text) => onChange(text.replace(/[^0-9+]/g, ''))}
                    onBlur={onBlur}
                    error={errors.whatsapp_number?.message}
                    helperText="Your opponents will use this to coordinate match details"
                  />
                )}
              />

              {submitError ? (
                <View className="mb-4 rounded-2xl bg-[#FF4C4C]/10 p-3">
                  <Text className="text-[12px] text-[#FF4C4C]">
                    {submitError}
                  </Text>
                </View>
              ) : null}

              <View className="mt-auto pt-6">
                <Button
                  title="Let's Go"
                  onPress={handleSubmit(onSubmit)}
                  isLoading={isSubmitting}
                  variant="primary"
                  className="mb-2"
                />

                <Pressable
                  onPress={handleSkip}
                  className="items-center py-2"
                  accessibilityRole="button"
                  accessibilityLabel="Skip profile setup for now"
                >
                  <Text className="text-[14px] font-medium text-[#00F0FF]">
                    Skip for now
                  </Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
