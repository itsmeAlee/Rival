import { create } from 'zustand';
import type { Models } from 'react-native-appwrite';
import type { User } from '../types/user';

// ---------------------------------------------------------------------------
// Pending registration data — held between register → OTP screens
// ---------------------------------------------------------------------------

export interface PendingRegistrationData {
  email: string;
  password: string;
  displayName: string;
  username: string;
  whatsappNumber?: string;
  otpUserId: string;
}

// ---------------------------------------------------------------------------
// Store interface
// ---------------------------------------------------------------------------

interface AuthState {
  /** Users collection document (profile data) */
  user: User | null;
  /** Raw Appwrite auth account */
  account: Models.User<Models.Preferences> | null;
  /** Current Appwrite session */
  session: Models.Session | null;
  /** True while session is being checked or auth action is in-flight */
  isLoading: boolean;
  /** True when both session and user are loaded */
  isAuthenticated: boolean;
  /** True if the user has set their whatsapp_number — used to prompt profile completion */
  hasCompletedProfile: boolean;
  /** True when the user skips profile setup for the current authenticated session */
  hasSkippedProfileSetup: boolean;
  /** Temporarily holds form data between register screen and OTP screen */
  pendingRegistration: PendingRegistrationData | null;

  /** Sets all auth state atomically after a successful login/register */
  setAuth: (
    account: Models.User<Models.Preferences>,
    user: User,
    session: Models.Session,
  ) => void;
  /** Resets all auth state to null/false */
  clearAuth: () => void;
  /** Sets the loading flag */
  setLoading: (value: boolean) => void;
  /** Merges partial user updates into the stored User document */
  updateUser: (updates: Partial<User>) => void;
  /** Marks profile setup as skipped for this session */
  setProfileSetupSkipped: (value: boolean) => void;
  /** Stores or clears the pending registration data for the OTP flow */
  setPendingRegistration: (data: PendingRegistrationData | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  account: null,
  session: null,
  isLoading: true,
  isAuthenticated: false,
  hasCompletedProfile: false,
  hasSkippedProfileSetup: false,
  pendingRegistration: null,

  setAuth: (account, user, session) =>
    set({
      account,
      user,
      session,
      isAuthenticated: true,
      hasCompletedProfile: !!user.whatsapp_number,
      hasSkippedProfileSetup: false,
    }),

  clearAuth: () =>
    set({
      user: null,
      account: null,
      session: null,
      isAuthenticated: false,
      hasCompletedProfile: false,
      hasSkippedProfileSetup: false,
      pendingRegistration: null,
    }),

  setLoading: (value) => set({ isLoading: value }),

  updateUser: (updates) =>
    set((state) => {
      if (!state.user) return state;

      const updatedUser = { ...state.user, ...updates };
      const hasWhatsappUpdate = updates.whatsapp_number !== undefined;
      const hasCompletedProfile = hasWhatsappUpdate
        ? !!updates.whatsapp_number?.trim()
        : state.hasCompletedProfile;

      return {
        user: updatedUser,
        hasCompletedProfile,
        hasSkippedProfileSetup: hasCompletedProfile
          ? false
          : state.hasSkippedProfileSetup,
      };
    }),

  setProfileSetupSkipped: (value) => set({ hasSkippedProfileSetup: value }),

  setPendingRegistration: (data) => set({ pendingRegistration: data }),
}));
