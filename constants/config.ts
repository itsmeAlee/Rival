/**
 * App-wide configuration constants.
 */
export const APP_CONFIG = {
  APP_NAME: 'Rival',
  APP_SLUG: 'rival',
  /** React Query stale time: 5 minutes */
  STALE_TIME: 1000 * 60 * 5,
  /** React Query garbage collection time: 24 hours */
  GC_TIME: 1000 * 60 * 60 * 24,
  /** Retry count when online */
  RETRY_ONLINE: 1,
  /** Retry count when offline */
  RETRY_OFFLINE: 0,
} as const;
