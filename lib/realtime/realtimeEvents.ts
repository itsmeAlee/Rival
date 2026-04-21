import { DB_ID, COLLECTIONS } from '../appwrite/config';

/**
 * Appwrite Realtime channel string constants.
 *
 * Channel format (Appwrite SDK v16+):
 *   databases.<DB_ID>.collections.<COLLECTION_ID>.documents
 *   databases.<DB_ID>.collections.<COLLECTION_ID>.documents.<DOCUMENT_ID>
 */

/** Subscribe to all changes in the Matches collection (live feed updates) */
export const MATCHES_CHANNEL = `databases.${DB_ID}.collections.${COLLECTIONS.MATCHES}.documents`;

/** Subscribe to all changes in the Messages collection */
export const MESSAGES_CHANNEL = `databases.${DB_ID}.collections.${COLLECTIONS.MESSAGES}.documents`;

/**
 * Build a channel string for a single match document.
 * Used to detect when your match gets accepted.
 */
export function buildMatchChannel(matchId: string): string {
  return `databases.${DB_ID}.collections.${COLLECTIONS.MATCHES}.documents.${matchId}`;
}

/**
 * Build a channel string for messages belonging to a specific match.
 * Subscribes to the entire Messages collection — filter by match_id in the callback.
 */
export function buildChatChannel(_matchId: string): string {
  // Appwrite Realtime subscriptions are at the collection or document level.
  // To get messages for a specific match, we subscribe to the entire Messages
  // collection and filter events by match_id in the callback.
  return `databases.${DB_ID}.collections.${COLLECTIONS.MESSAGES}.documents`;
}
