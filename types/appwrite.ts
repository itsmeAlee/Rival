import { Models } from 'react-native-appwrite';

/**
 * Base document type extending Appwrite's Document model.
 * All collection document interfaces should extend this.
 */
export type AppwriteDocument = Models.Document;

/**
 * Realtime event response payload shape.
 */
export interface RealtimeEvent<T extends AppwriteDocument = AppwriteDocument> {
  events: string[];
  channels: string[];
  timestamp: number;
  payload: T;
}
