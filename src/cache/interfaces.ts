/**
 * Cache interface following Clean Architecture principles
 */
export interface ICache {
  /**
   * Get value from cache
   */
  get<T>(key: string): T | undefined;

  /**
   * Set value in cache with optional TTL
   */
  set<T>(key: string, value: T, ttlSeconds?: number): boolean;

  /**
   * Check if key exists in cache
   */
  has(key: string): boolean;

  /**
   * Delete key from cache
   */
  del(key: string): number;

  /**
   * Clear all cache entries
   */
  flushAll(): void;

  /**
   * Get cache statistics
   */
  getStats(): CacheStats;

  /**
   * Get all cache keys
   */
  keys(): string[];
}

export interface CacheStats {
  keys: number;
  hits: number;
  misses: number;
  hitRate: number;
}

export interface CacheConfig {
  stdTTL: number;          // Standard TTL in seconds
  checkperiod: number;     // Period in seconds for automatic delete check
  useClones: boolean;      // Whether to clone variables when setting/getting
  deleteOnExpire: boolean; // Whether to delete expired keys
  enableLegacyCallbacks: boolean; // Whether to enable legacy callbacks
}
