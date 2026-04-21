import { Query } from 'react-native-appwrite';
import { databases } from './client';
import { DB_ID, COLLECTIONS } from './config';
import type { GroundDocument } from '../../types/ground';

// ---------------------------------------------------------------------------
// Error classes
// ---------------------------------------------------------------------------

export class GroundNotFoundError extends Error {
  constructor(message = 'Ground not found') {
    super(message);
    this.name = 'GroundNotFoundError';
  }
}

// ---------------------------------------------------------------------------
// FUNCTION 1 — getAllGrounds
// ---------------------------------------------------------------------------

/**
 * Queries the Grounds collection for all active grounds.
 * Orders results by name ascending.
 *
 * Uses DB_ID and COLLECTIONS.GROUNDS from lib/appwrite/config.ts.
 */
export async function getAllGrounds(): Promise<GroundDocument[]> {
  try {
    const response = await databases.listDocuments<GroundDocument>(
      DB_ID,
      COLLECTIONS.GROUNDS,
      [
        Query.equal('is_active', true),
        Query.orderAsc('name'),
      ]
    );
    return response.documents;
  } catch (error) {
    console.error('Error fetching all grounds:', error);
    return [];
  }
}

// ---------------------------------------------------------------------------
// FUNCTION 2 — getGroundById
// ---------------------------------------------------------------------------

/**
 * Fetches a single ground document by its Appwrite document ID.
 * Throws GroundNotFoundError if the document does not exist.
 */
export async function getGroundById(groundId: string): Promise<GroundDocument> {
  try {
    const response = await databases.getDocument<GroundDocument>(
      DB_ID,
      COLLECTIONS.GROUNDS,
      groundId,
    );
    return response;
  } catch (error) {
    console.error(`Error fetching ground with ID ${groundId}:`, error);
    throw new GroundNotFoundError();
  }
}
