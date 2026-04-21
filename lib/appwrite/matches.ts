import { ID, Query } from 'react-native-appwrite';
import { databases, account } from './client';
import { DB_ID, COLLECTIONS } from './config';
import type { MatchDocument } from '../../types/match';
import type { User } from '../../types/user';
import { MVP_CITY_ID, MVP_SPORT_ID } from '../../constants/mvp';

// ---------------------------------------------------------------------------
// Error classes
// ---------------------------------------------------------------------------

export class MatchNotFoundError extends Error {
  constructor(message = 'Match not found') {
    super(message);
    this.name = 'MatchNotFoundError';
  }
}

export class MatchAlreadyAcceptedError extends Error {
  constructor(message = 'This match has already been accepted') {
    super(message);
    this.name = 'MatchAlreadyAcceptedError';
  }
}

export class CannotAcceptOwnMatchError extends Error {
  constructor(message = 'You cannot accept your own match') {
    super(message);
    this.name = 'CannotAcceptOwnMatchError';
  }
}

export class UnauthorizedMatchActionError extends Error {
  constructor(message = 'You are not authorized to perform this action') {
    super(message);
    this.name = 'UnauthorizedMatchActionError';
  }
}

export class UserNotFoundError extends Error {
  constructor(message = 'User not found') {
    super(message);
    this.name = 'UserNotFoundError';
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

// ---------------------------------------------------------------------------
// Input types
// ---------------------------------------------------------------------------

export interface CreateMatchInput {
  ground_id: string;
  match_date: string;
  match_time: string;
  end_time: string;
  skill_level: 'casual' | 'competitive' | 'open';
  cost_split_type: '50_50' | 'loser_pays' | 'host_pays' | 'challenger_pays';
  total_cost: number;
  price_per_hour: number;
  notes?: string;
}

// ---------------------------------------------------------------------------
// FUNCTION 1 — getOpenMatches
// ---------------------------------------------------------------------------

/**
 * Queries the Matches collection for all open matches in the MVP city & sport.
 * Orders by match_date ascending (soonest first), limited to 50.
 */
export async function getOpenMatches(): Promise<MatchDocument[]> {
  try {
    const response = await databases.listDocuments<MatchDocument>(
      DB_ID,
      COLLECTIONS.MATCHES,
      [
        Query.equal('status', 'open'),
        Query.equal('city_id', MVP_CITY_ID),
        Query.equal('sport_id', MVP_SPORT_ID),
        Query.orderAsc('match_date'),
        Query.limit(50),
      ],
    );

    return response.documents;
  } catch (error) {
    console.error('Error fetching open matches:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// FUNCTION 2 — getMatchById
// ---------------------------------------------------------------------------

/**
 * Fetches a single match document by ID.
 * Throws MatchNotFoundError if the document doesn't exist.
 */
export async function getMatchById(matchId: string): Promise<MatchDocument> {
  try {
    const response = await databases.getDocument<MatchDocument>(
      DB_ID,
      COLLECTIONS.MATCHES,
      matchId,
    );

    return response;
  } catch (error) {
    console.error(`Error fetching match with ID ${matchId}:`, error);
    throw new MatchNotFoundError();
  }
}

// ---------------------------------------------------------------------------
// FUNCTION 3 — getMyMatches
// ---------------------------------------------------------------------------

/**
 * Queries matches where the given user is either host or challenger.
 * Deduplicates results if Query.or() is not supported.
 */
export async function getMyMatches(authUserId: string): Promise<MatchDocument[]> {
  try {
    // Attempt Query.or()
    const response = await databases.listDocuments<MatchDocument>(
      DB_ID,
      COLLECTIONS.MATCHES,
      [
        Query.or([
          Query.equal('host_user_id', authUserId),
          Query.equal('challenger_user_id', authUserId),
        ]),
        Query.orderDesc('match_date'),
      ],
    );
    return response.documents;
  } catch (error) {
    console.warn('Query.or() fallback — running dual queries:', error);
    
    // Fallback: run two queries and merge
    const [hostMatches, challengerMatches] = await Promise.all([
      databases.listDocuments<MatchDocument>(
        DB_ID,
        COLLECTIONS.MATCHES,
        [Query.equal('host_user_id', authUserId), Query.orderDesc('match_date')]
      ),
      databases.listDocuments<MatchDocument>(
        DB_ID,
        COLLECTIONS.MATCHES,
        [Query.equal('challenger_user_id', authUserId), Query.orderDesc('match_date')]
      )
    ]);

    const allMatches = [...hostMatches.documents, ...challengerMatches.documents];
    
    // Deduplicate by $id
    const seenIds = new Set<string>();
    const uniqueMatches = allMatches.filter(match => {
      if (seenIds.has(match.$id)) return false;
      seenIds.add(match.$id);
      return true;
    });

    // Sort by date desc
    return uniqueMatches.sort((a, b) => b.match_date.localeCompare(a.match_date));
  }
}

// ---------------------------------------------------------------------------
// FUNCTION 4 — getUserByAuthId
// ---------------------------------------------------------------------------

/**
 * Queries Users collection with Query.equal('auth_user_id', authUserId)
 */
export async function getUserByAuthId(authUserId: string): Promise<User> {
  try {
    const response = await databases.listDocuments<User>(
      DB_ID,
      COLLECTIONS.USERS,
      [Query.equal('auth_user_id', authUserId), Query.limit(1)]
    );

    if (response.documents.length === 0) {
      throw new UserNotFoundError();
    }

    return response.documents[0];
  } catch (error) {
    if (error instanceof UserNotFoundError) throw error;
    console.error('Error fetching user by auth ID:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// FUNCTION 5 — createMatch
// ---------------------------------------------------------------------------

/**
 * Creates a new match document.
 * Auto-populates: sport_id, city_id, status, host_user_id.
 */
export async function createMatch(data: CreateMatchInput): Promise<MatchDocument> {
  try {
    const currentUser = await account.get();

    const response = await databases.createDocument<MatchDocument>(
      DB_ID,
      COLLECTIONS.MATCHES,
      ID.unique(),
      {
        ...data,
        sport_id: MVP_SPORT_ID,
        city_id: MVP_CITY_ID,
        status: 'open',
        host_user_id: currentUser.$id,
        challenger_user_id: null,
        cancelled_by: null,
        cancellation_reason: null,
        notes: data.notes || '',
      }
    );

    return response;
  } catch (error) {
    console.error('Error creating match:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// FUNCTION 6 — acceptMatch
// ---------------------------------------------------------------------------

/**
 * Accepts an open match.
 */
export async function acceptMatch(matchId: string): Promise<MatchDocument> {
  try {
    const currentUser = await account.get();
    const match = await getMatchById(matchId);

    if (match.status !== 'open') {
      throw new MatchAlreadyAcceptedError();
    }

    if (match.host_user_id === currentUser.$id) {
      throw new CannotAcceptOwnMatchError();
    }

    const response = await databases.updateDocument<MatchDocument>(
      DB_ID,
      COLLECTIONS.MATCHES,
      matchId,
      {
        status: 'accepted',
        challenger_user_id: currentUser.$id,
      }
    );

    return response;
  } catch (error) {
    if (
      error instanceof MatchAlreadyAcceptedError ||
      error instanceof CannotAcceptOwnMatchError ||
      error instanceof MatchNotFoundError
    ) {
      throw error;
    }
    console.error('Error accepting match:', error);
    throw error;
  }
}

// ---------------------------------------------------------------------------
// FUNCTION 7 — cancelMatch
// ---------------------------------------------------------------------------

/**
 * Cancels a match. Requires a reason of at least 10 chars.
 */
export async function cancelMatch(matchId: string, reason: string): Promise<MatchDocument> {
  try {
    if (reason.length < 10) {
      throw new ValidationError('Reason must be at least 10 characters long');
    }

    const currentUser = await account.get();
    const match = await getMatchById(matchId);

    if (match.host_user_id !== currentUser.$id && match.challenger_user_id !== currentUser.$id) {
      throw new UnauthorizedMatchActionError();
    }

    const response = await databases.updateDocument<MatchDocument>(
      DB_ID,
      COLLECTIONS.MATCHES,
      matchId,
      {
        status: 'cancelled',
        cancellation_reason: reason,
        cancelled_by: currentUser.$id,
      }
    );

    return response;
  } catch (error) {
    if (
      error instanceof ValidationError ||
      error instanceof UnauthorizedMatchActionError ||
      error instanceof MatchNotFoundError
    ) {
      throw error;
    }
    console.error('Error cancelling match:', error);
    throw error;
  }
}
