import { Client, Account, Databases } from 'react-native-appwrite';
import Constants from 'expo-constants';

const endpoint = Constants.expoConfig?.extra?.APPWRITE_ENDPOINT as string;
const projectId = Constants.expoConfig?.extra?.APPWRITE_PROJECT_ID as string;

/**
 * Singleton Appwrite Client.
 * Initialized once and shared across all service modules.
 */
const client = new Client();

if (endpoint && projectId) {
  client.setEndpoint(endpoint).setProject(projectId);
}

/**
 * Singleton Appwrite service instances.
 */
const account = new Account(client);
const databases = new Databases(client);

export { client, account, databases };
