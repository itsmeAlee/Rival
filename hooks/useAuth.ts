import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../stores/authStore';
import type { RegisterFormData } from '../lib/validations/authSchemas';
import {
  checkUsernameAvailable,
  sendEmailOTP,
  verifyEmailOTP,
  completeRegistration,
  loginUser,
  logoutUser,
  getCurrentSession,
  getCurrentUser,
  updateUserProfile as persistUserProfile,
  AuthError,
  OTPInvalidError,
  OTPExpiredError,
  UsernameTakenError,
} from '../lib/appwrite/auth';

/**
 * Single interface the UI uses for all auth operations.
 * Screens never call lib/appwrite/auth.ts directly — they go through this hook.
 */
export function useAuth() {
  const router = useRouter();
  const {
    user,
    account,
    session,
    isLoading,
    isAuthenticated,
    hasCompletedProfile,
    hasSkippedProfileSetup,
    pendingRegistration,
    setAuth,
    clearAuth,
    setLoading,
    updateUser,
    setProfileSetupSkipped,
    setPendingRegistration,
  } = useAuthStore();

  // -------------------------------------------------------------------------
  // login
  // -------------------------------------------------------------------------

  const login = useCallback(
    async (
      email: string,
      password: string,
    ): Promise<{ success: boolean; error?: string }> => {
      try {
        setLoading(true);
        const result = await loginUser(email, password);
        setAuth(result.account, result.userDoc, result.session);
        return { success: true };
      } catch (error) {
        return { success: false, error: getErrorMessage(error) };
      } finally {
        setLoading(false);
      }
    },
    [setAuth, setLoading],
  );

  // -------------------------------------------------------------------------
  // initiateRegistration — Step 1 of the new OTP flow
  // -------------------------------------------------------------------------

  /**
   * Validates username availability, then sends an OTP to the email.
   * On success, stores form data in pendingRegistration and the caller
   * navigates to the OTP screen.
   */
  const initiateRegistration = useCallback(
    async (
      formData: RegisterFormData,
    ): Promise<{ success: boolean; error?: string }> => {
      try {
        setLoading(true);

        // 1. Check username availability
        const usernameAvailable = await checkUsernameAvailable(
          formData.username,
        );
        if (!usernameAvailable) {
          return {
            success: false,
            error: 'This username is already taken. Please choose another.',
          };
        }

        // 2. Send OTP email
        const { userId: otpUserId } = await sendEmailOTP(
          formData.email.trim(),
        );

        // 3. Store pending registration data for OTP screen
        setPendingRegistration({
          email: formData.email.trim(),
          password: formData.password,
          displayName: formData.display_name.trim(),
          username: formData.username.trim(),
          whatsappNumber: formData.whatsapp_number?.trim() || undefined,
          otpUserId,
        });

        return { success: true };
      } catch (error) {
        return { success: false, error: getErrorMessage(error) };
      } finally {
        setLoading(false);
      }
    },
    [setLoading, setPendingRegistration],
  );

  // -------------------------------------------------------------------------
  // verifyOTP — Step 2 of the new OTP flow
  // -------------------------------------------------------------------------

  /**
   * Verifies the OTP, then creates the user account and profile document.
   * On success, sets the auth state — the root layout handles navigation.
   */
  const verifyOTP = useCallback(
    async (otp: string): Promise<{ success: boolean; error?: string }> => {
      const pending = useAuthStore.getState().pendingRegistration;

      if (!pending) {
        return {
          success: false,
          error: 'Session expired. Please register again.',
        };
      }

      try {
        setLoading(true);

        // 1. Verify the OTP — creates a session
        await verifyEmailOTP(pending.otpUserId, otp);

        // 2. Complete registration — set password, create profile doc
        const { session: newSession, userDoc } = await completeRegistration({
          email: pending.email,
          password: pending.password,
          displayName: pending.displayName,
          username: pending.username,
          whatsappNumber: pending.whatsappNumber,
        });

        // 3. Fetch the full account object for the store
        const currentUser = await getCurrentUser();

        if (currentUser) {
          setAuth(currentUser.account, currentUser.userDoc, newSession);
        } else {
          // Fallback: use what we have
          const authAccount = await import('../lib/appwrite/client').then(
            (m) => m.account.get(),
          );
          setAuth(authAccount, userDoc, newSession);
        }

        // 4. Clear pending data
        setPendingRegistration(null);

        return { success: true };
      } catch (error) {
        if (error instanceof OTPInvalidError) {
          return {
            success: false,
            error: 'Incorrect code. Please try again.',
          };
        }
        if (error instanceof OTPExpiredError) {
          return {
            success: false,
            error: 'Code expired. Please request a new one.',
          };
        }
        return { success: false, error: getErrorMessage(error) };
      } finally {
        setLoading(false);
      }
    },
    [setAuth, setLoading, setPendingRegistration],
  );

  // -------------------------------------------------------------------------
  // resendOTP — Resend a new OTP code
  // -------------------------------------------------------------------------

  const resendOTP = useCallback(
    async (): Promise<{ success: boolean; error?: string }> => {
      const pending = useAuthStore.getState().pendingRegistration;

      if (!pending) {
        return {
          success: false,
          error: 'Session expired. Please register again.',
        };
      }

      try {
        const { userId: newOtpUserId } = await sendEmailOTP(pending.email);

        // Update the stored otpUserId with the new one
        setPendingRegistration({
          ...pending,
          otpUserId: newOtpUserId,
        });

        return { success: true };
      } catch (error) {
        return { success: false, error: getErrorMessage(error) };
      }
    },
    [setPendingRegistration],
  );

  // -------------------------------------------------------------------------
  // logout
  // -------------------------------------------------------------------------

  const logout = useCallback(async (): Promise<void> => {
    try {
      await logoutUser();
    } catch {
      // Still clear local state even if the server call fails
    }
    clearAuth();
    router.replace('/(auth)/login');
  }, [clearAuth, router]);

  // -------------------------------------------------------------------------
  // restoreSession — called once on app launch from root layout
  // -------------------------------------------------------------------------

  const restoreSession = useCallback(async (): Promise<boolean> => {
    try {
      const existingSession = await getCurrentSession();
      if (!existingSession) return false;

      const currentUser = await getCurrentUser();
      if (!currentUser) return false;

      setAuth(currentUser.account, currentUser.userDoc, existingSession);
      return true;
    } catch {
      clearAuth();
      return false;
    }
  }, [setAuth, clearAuth]);

  // -------------------------------------------------------------------------
  // updateUserProfile — used by onboarding/profile edit surfaces
  // -------------------------------------------------------------------------

  const updateUserProfile = useCallback(
    async (updates: {
      display_name?: string;
      whatsapp_number?: string;
      phone_number?: string;
      avatar_url?: string;
      preferred_sports?: string[];
    }): Promise<{ success: boolean; error?: string }> => {
      if (!user) {
        return { success: false, error: 'You need to be logged in first.' };
      }

      try {
        setLoading(true);

        const normalizedWhatsapp = updates.whatsapp_number?.trim();

        const updatedUser = await persistUserProfile(user.$id, {
          ...updates,
          whatsapp_number: normalizedWhatsapp,
        });

        updateUser(updatedUser);
        if (normalizedWhatsapp) {
          setProfileSetupSkipped(false);
        }

        return { success: true };
      } catch (error) {
        return { success: false, error: getErrorMessage(error) };
      } finally {
        setLoading(false);
      }
    },
    [setLoading, setProfileSetupSkipped, updateUser, user],
  );

  const markProfileSetupSkipped = useCallback(
    (value: boolean) => {
      setProfileSetupSkipped(value);
    },
    [setProfileSetupSkipped],
  );

  return {
    user,
    account,
    session,
    isLoading,
    isAuthenticated,
    hasCompletedProfile,
    hasSkippedProfileSetup,
    pendingRegistration,
    login,
    initiateRegistration,
    verifyOTP,
    resendOTP,
    logout,
    restoreSession,
    updateUserProfile,
    markProfileSetupSkipped,
  };
}

// ---------------------------------------------------------------------------
// Human-readable error messages for UI display
// ---------------------------------------------------------------------------

function getErrorMessage(error: unknown): string {
  if (error instanceof AuthError) {
    switch (error.code) {
      case 'invalid_credentials':
        return 'Incorrect email or password';
      case 'email_exists':
        return 'An account with this email already exists';
      case 'profile_not_found':
        return 'Account exists but profile was not found. Please contact support.';
      case 'network_error':
        return 'No internet connection. Please try again.';
      default:
        return 'Something went wrong. Please try again.';
    }
  }
  if (error instanceof UsernameTakenError) {
    return 'This username is already taken. Please choose another.';
  }
  return 'Something went wrong. Please try again.';
}
