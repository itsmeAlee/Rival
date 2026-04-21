import { ID, Query, AppwriteException } from 'react-native-appwrite';
import type { Models } from 'react-native-appwrite';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { account, databases } from './client';
import { DB_ID, COLLECTIONS } from './config';
import { MVP_CITY_ID, MVP_SPORT_ID } from '../../constants/mvp';
import type { User } from '../../types/user';
import { useAuthStore } from '../../stores/authStore';

const SESSION_STORAGE_KEY = 'rival_session';

// ---------------------------------------------------------------------------
// Error classes
// ---------------------------------------------------------------------------

export type AuthErrorCode =
  | 'invalid_credentials'
  | 'email_exists'
  | 'profile_not_found'
  | 'network_error'
  | 'unknown';

export class AuthError extends Error {
  code: AuthErrorCode;

  constructor(message: string, code: AuthErrorCode) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
  }
}

export class OTPInvalidError extends Error {
  constructor(message = 'The verification code is incorrect.') {
    super(message);
    this.name = 'OTPInvalidError';
  }
}

export class OTPExpiredError extends Error {
  constructor(message = 'The verification code has expired.') {
    super(message);
    this.name = 'OTPExpiredError';
  }
}

export class UsernameTakenError extends Error {
  constructor(message = 'This username is already taken.') {
    super(message);
    this.name = 'UsernameTakenError';
  }
}

export class RegistrationIncompleteError extends Error {
  constructor(
    message = 'Registration could not be completed. Please try again.',
  ) {
    super(message);
    this.name = 'RegistrationIncompleteError';
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function mapAppwriteError(error: unknown): AuthError {
  if (error instanceof AppwriteException) {
    switch (error.code) {
      case 401:
        return new AuthError(
          'Incorrect email or password',
          'invalid_credentials',
        );
      case 409:
        return new AuthError(
          'An account with this email already exists',
          'email_exists',
        );
      default:
        return new AuthError(
          error.message || 'Something went wrong. Please try again.',
          'unknown',
        );
    }
  }

  if (
    error instanceof Error &&
    error.message?.toLowerCase().includes('network')
  ) {
    return new AuthError(
      'No internet connection. Please try again.',
      'network_error',
    );
  }

  return new AuthError('Something went wrong. Please try again.', 'unknown');
}

// ---------------------------------------------------------------------------
// FUNCTION 1 — checkUsernameAvailable
// ---------------------------------------------------------------------------

/**
 * Queries the Users collection to see if a username is already taken.
 * Returns true if the username is available, false otherwise.
 */
export async function checkUsernameAvailable(
  username: string,
): Promise<boolean> {
  try {
    const result = await databases.listDocuments<User>({
      databaseId: DB_ID,
      collectionId: COLLECTIONS.USERS,
      queries: [Query.equal('username', username.toLowerCase())],
    });
    return result.documents.length === 0;
  } catch {
    // If the query fails, err on the side of caution — allow the user
    // to proceed and let the unique index catch duplicates on write.
    return true;
  }
}

// ---------------------------------------------------------------------------
// FUNCTION 2 — sendEmailOTP
// ---------------------------------------------------------------------------

/**
 * Sends a 6-digit OTP to the user's email via Appwrite's createEmailToken.
 *
 * Per Appwrite docs: If the email address has never been used, a new account
 * is created using the provided userId. Otherwise, the userId is ignored and
 * the existing account receives the OTP.
 *
 * Does NOT create any database document. The secret is valid for 15 minutes.
 */
export async function sendEmailOTP(
  email: string,
): Promise<{ userId: string }> {
  try {
    const token = await account.createEmailToken({
      userId: ID.unique(),
      email,
    });
    return { userId: token.userId };
  } catch (error) {
    throw mapAppwriteError(error);
  }
}

// ---------------------------------------------------------------------------
// FUNCTION 3 — verifyEmailOTP
// ---------------------------------------------------------------------------

/**
 * Verifies the 6-digit OTP by creating a session with Appwrite.
 *
 * Per Appwrite docs: account.createSession({ userId, secret }) completes
 * the email token login flow.
 *
 * @throws OTPInvalidError — wrong code
 * @throws OTPExpiredError  — code expired (401 with specific message)
 */
export async function verifyEmailOTP(
  userId: string,
  secret: string,
): Promise<Models.Session> {
  try {
    const session = await account.createSession({
      userId,
      secret,
    });
    return session;
  } catch (error) {
    if (error instanceof AppwriteException) {
      const msg = error.message?.toLowerCase() ?? '';
      if (msg.includes('expired') || msg.includes('token')) {
        throw new OTPExpiredError();
      }
      if (error.code === 401) {
        throw new OTPInvalidError();
      }
    }
    throw mapAppwriteError(error);
  }
}

// ---------------------------------------------------------------------------
// FUNCTION 4 — completeRegistration
// ---------------------------------------------------------------------------

export interface CompleteRegistrationInput {
  email: string;
  password: string;
  displayName: string;
  username: string;
  whatsappNumber?: string;
}

/**
 * Called ONLY after OTP verification succeeds and a session exists.
 *
 * Step A: Update the account password (the account was created by
 *         createEmailToken with no password — we need to set one).
 * Step B: Update the account name.
 * Step C: Create the Users collection document with all profile data.
 */
export async function completeRegistration(
  data: CompleteRegistrationInput,
): Promise<{ session: Models.Session; userDoc: User }> {
  try {
    // Get the current session (created by verifyEmailOTP)
    const session = await account.getSession({ sessionId: 'current' });

    // Step A: Set password on the account created via email token.
    // Appwrite's updatePassword requires newPassword and optionally oldPassword.
    // Since the account was created via email token (no password set), we pass
    // only the new password.
    try {
      await account.updatePassword({
        password: data.password,
      });
    } catch (error) {
      // If password update fails because it was already set, continue.
      // This handles edge cases where the user retries after a partial failure.
      if (
        error instanceof AppwriteException &&
        error.code !== 401
      ) {
        throw error;
      }
    }

    // Step B: Set the display name on the auth account
    await account.updateName({ name: data.displayName });

    // Step C: Get the auth account ID
    const authAccount = await account.get();

    // Step D: Create the Users collection document
    const userDoc = await databases.createDocument<User>({
      databaseId: DB_ID,
      collectionId: COLLECTIONS.USERS,
      documentId: ID.unique(),
      data: {
        auth_user_id: authAccount.$id,
        username: data.username.toLowerCase(),
        display_name: data.displayName,
        phone_number: '',
        avatar_url: '',
        city_id: MVP_CITY_ID,
        reputation_score: 100,
        total_matches: 0,
        matches_cancelled: 0,
        matches_completed: 0,
        preferred_sports: [MVP_SPORT_ID],
        whatsapp_number: data.whatsappNumber?.trim() || null,
      },
    });

    // Cache session info for offline restore
    await AsyncStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ sessionId: session.$id, userId: authAccount.$id }),
    );

    return { session, userDoc };
  } catch (error) {
    if (
      error instanceof AuthError ||
      error instanceof RegistrationIncompleteError
    ) {
      throw error;
    }
    throw new RegistrationIncompleteError(
      'Registration could not be completed. Please try again.',
    );
  }
}

// ---------------------------------------------------------------------------
// FUNCTION 5 — loginUser
// ---------------------------------------------------------------------------

/**
 * Creates an email-password session, fetches the auth account, and queries
 * the Users collection for the matching profile document.
 *
 * @throws AuthError('invalid_credentials') — wrong email/password
 * @throws AuthError('profile_not_found')   — session valid but no profile
 */
export async function loginUser(
  email: string,
  password: string,
): Promise<{
  session: Models.Session;
  account: Models.User<Models.Preferences>;
  userDoc: User;
}> {
  try {
    // 1. Create session
    const session = await account.createEmailPasswordSession({
      email,
      password,
    });

    // 2. Get the auth account
    const authAccount = await account.get();

    // 3. Query Users collection for the profile document
    const userDocs = await databases.listDocuments<User>({
      databaseId: DB_ID,
      collectionId: COLLECTIONS.USERS,
      queries: [Query.equal('auth_user_id', authAccount.$id)],
    });

    if (userDocs.documents.length === 0) {
      throw new AuthError(
        'Account exists but no profile was found.',
        'profile_not_found',
      );
    }

    const userDoc = userDocs.documents[0];

    // 4. Cache session info
    await AsyncStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ sessionId: session.$id, userId: authAccount.$id }),
    );

    return { session, account: authAccount, userDoc };
  } catch (error) {
    if (error instanceof AuthError) throw error;
    throw mapAppwriteError(error);
  }
}

// ---------------------------------------------------------------------------
// FUNCTION 6 — logoutUser
// ---------------------------------------------------------------------------

/**
 * Deletes the current Appwrite session, clears Zustand auth state,
 * and removes the cached session from AsyncStorage.
 */
export async function logoutUser(): Promise<void> {
  try {
    await account.deleteSession({ sessionId: 'current' });
  } catch {
    // Swallow — we still want to clear local state
  }

  useAuthStore.getState().clearAuth();
  await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
}

// ---------------------------------------------------------------------------
// FUNCTION 7 — getCurrentSession
// ---------------------------------------------------------------------------

/**
 * Returns the active Appwrite session, or null if none exists.
 * Called on app launch to silently restore a session — never throws.
 */
export async function getCurrentSession(): Promise<Models.Session | null> {
  try {
    return await account.getSession({ sessionId: 'current' });
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// FUNCTION 8 — getCurrentUser
// ---------------------------------------------------------------------------

/**
 * Fetches the auth account and the matching Users collection document.
 * Returns null (never throws) if either call fails — used for silent
 * session restoration on app launch.
 */
export async function getCurrentUser(): Promise<{
  account: Models.User<Models.Preferences>;
  userDoc: User;
} | null> {
  try {
    const authAccount = await account.get();

    const userDocs = await databases.listDocuments<User>({
      databaseId: DB_ID,
      collectionId: COLLECTIONS.USERS,
      queries: [Query.equal('auth_user_id', authAccount.$id)],
    });

    if (userDocs.documents.length === 0) return null;

    return { account: authAccount, userDoc: userDocs.documents[0] };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// FUNCTION 9 — updateUserProfile
// ---------------------------------------------------------------------------

/** Fields the UI is allowed to modify on the Users document. */
type AllowedProfileUpdates = Pick<
  User,
  | 'display_name'
  | 'whatsapp_number'
  | 'phone_number'
  | 'avatar_url'
  | 'preferred_sports'
>;

/**
 * Updates allowed fields on a Users collection document.
 * Silently strips any protected fields (reputation_score, total_matches, etc.)
 * to prevent client-side tampering.
 */
export async function updateUserProfile(
  userId: string,
  updates: Partial<AllowedProfileUpdates>,
): Promise<User> {
  // Destructure only the explicitly allowed fields
  const {
    display_name,
    whatsapp_number,
    phone_number,
    avatar_url,
    preferred_sports,
  } = updates;

  const safeUpdates: Record<string, unknown> = {};
  if (display_name !== undefined) safeUpdates.display_name = display_name;
  if (whatsapp_number !== undefined)
    safeUpdates.whatsapp_number = whatsapp_number;
  if (phone_number !== undefined) safeUpdates.phone_number = phone_number;
  if (avatar_url !== undefined) safeUpdates.avatar_url = avatar_url;
  if (preferred_sports !== undefined)
    safeUpdates.preferred_sports = preferred_sports;

  return databases.updateDocument<User>({
    databaseId: DB_ID,
    collectionId: COLLECTIONS.USERS,
    documentId: userId,
    data: safeUpdates as Record<string, string | string[] | null>,
  });
}
