import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Cache data to AsyncStorage with JSON serialization.
 * Failures are silently caught — cache errors must never crash the app.
 */
export async function cacheData<T>(key: string, data: T): Promise<void> {
  try {
    const jsonString = JSON.stringify(data);
    await AsyncStorage.setItem(key, jsonString);
  } catch {
    // Silently fail — cache write errors should never crash the app
  }
}

/**
 * Retrieve cached data from AsyncStorage with JSON deserialization.
 * Returns null if key not found or on any error.
 */
export async function getCachedData<T>(key: string): Promise<T | null> {
  try {
    const jsonString = await AsyncStorage.getItem(key);
    if (jsonString === null) return null;
    return JSON.parse(jsonString) as T;
  } catch {
    return null;
  }
}

/**
 * Remove a specific key from the AsyncStorage cache.
 * Failures are silently caught.
 */
export async function clearCache(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // Silently fail
  }
}
