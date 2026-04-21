import { client } from '../appwrite/client';
import { DB_ID, COLLECTIONS } from '../appwrite/config';
import type { MatchDocument } from '../../types/match';

/**
 * Event payload structure for collection-level subscriptions.
 */
export interface RealtimeMatchEvent {
  events: string[];
  payload: MatchDocument;
}

/**
 * Subscribes to the entire Matches collection channel.
 * Triggers on any document creation, update, or deletion.
 *
 * Channel format: databases.[DB_ID].collections.[COLLECTION_ID].documents
 */
export function subscribeToMatchFeed(callback: (event: RealtimeMatchEvent) => void): () => void {
  const channel = `databases.${DB_ID}.collections.${COLLECTIONS.MATCHES}.documents`;
  
  const unsubscribe = client.subscribe(channel, (response) => {
    callback(response as unknown as RealtimeMatchEvent);
  });

  return unsubscribe;
}

/**
 * Subscribes to a single match document channel.
 * Only triggers the callback when the document is updated.
 *
 * Channel format: databases.[DB_ID].collections.[COLLECTION_ID].documents.[DOCUMENT_ID]
 */
export function subscribeToMatch(matchId: string, callback: (match: MatchDocument) => void): () => void {
  const channel = `databases.${DB_ID}.collections.${COLLECTIONS.MATCHES}.documents.${matchId}`;

  const unsubscribe = client.subscribe(channel, (response) => {
    // Only trigger callback on update events
    if (response.events.some(event => event.includes('.update'))) {
      callback(response.payload as MatchDocument);
    }
  });

  return unsubscribe;
}
