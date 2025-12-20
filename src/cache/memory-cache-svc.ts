import NodeCache from 'node-cache';
import { ICache, CacheStats, CacheConfig } from './interfaces';

/**
 * Memory cache implementation using node-cache
 * Follows Clean Architecture principles with dependency injection
 */
export class MemoryCacheService implements ICache {
  private readonly cache: NodeCache;
  private readonly config: CacheConfig;

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = {
      stdTTL: config.stdTTL ?? 300, // 5 minutes default
      checkperiod: config.checkperiod ?? 300, // 5 minutes default
      useClones: config.useClones ?? false,
      deleteOnExpire: config.deleteOnExpire ?? true,
      enableLegacyCallbacks: config.enableLegacyCallbacks ?? false,
    };

    this.cache = new NodeCache(this.config);
    this.setupEventHandlers();
  }

  get<T>(key: string): T | undefined {
    try {
      const value = this.cache.get<T>(key);
      this.logCacheOperation('GET', key, value !== undefined);
      return value;
    } catch (error) {
      console.error(`Cache GET error for key "${key}":`, error);
      return undefined;
    }
  }

  set<T>(key: string, value: T, ttlSeconds?: number): boolean {
    try {
      const success = ttlSeconds !== undefined 
        ? this.cache.set(key, value, ttlSeconds)
        : this.cache.set(key, value);
      this.logCacheOperation('SET', key, success);
      return success;
    } catch (error) {
      console.error(`Cache SET error for key "${key}":`, error);
      return false;
    }
  }

  has(key: string): boolean {
    try {
      return this.cache.has(key);
    } catch (error) {
      console.error(`Cache HAS error for key "${key}":`, error);
      return false;
    }
  }

  del(key: string): number {
    try {
      const deletedCount = this.cache.del(key);
      this.logCacheOperation('DELETE', key, deletedCount > 0);
      return deletedCount;
    } catch (error) {
      console.error(`Cache DELETE error for key "${key}":`, error);
      return 0;
    }
  }

  flushAll(): void {
    try {
      this.cache.flushAll();
      console.log('Cache: All entries flushed');
    } catch (error) {
      console.error('Cache FLUSH_ALL error:', error);
    }
  }

  getStats(): CacheStats {
    try {
      const stats = this.cache.getStats();
      const hitRate = stats.hits + stats.misses > 0 
        ? (stats.hits / (stats.hits + stats.misses)) * 100 
        : 0;

      return {
        keys: this.cache.keys().length,
        hits: stats.hits,
        misses: stats.misses,
        hitRate: Math.round(hitRate * 100) / 100
      };
    } catch (error) {
      console.error('Cache STATS error:', error);
      return { keys: 0, hits: 0, misses: 0, hitRate: 0 };
    }
  }

  keys(): string[] {
    try {
      return this.cache.keys();
    } catch (error) {
      console.error('Cache KEYS error:', error);
      return [];
    }
  }

  /**
   * Get cache configuration
   */
  getConfig(): CacheConfig {
    return { ...this.config };
  }

  /**
   * Get remaining TTL for a key
   */
  getTtl(key: string): number {
    try {
      return this.cache.getTtl(key) || 0;
    } catch (error) {
      console.error(`Cache GET_TTL error for key "${key}":`, error);
      return 0;
    }
  }

  private setupEventHandlers(): void {
    this.cache.on('set', (key: string, value: any) => {
      console.debug(`Cache: Key "${key}" was set`);
    });

    this.cache.on('del', (key: string, value: any) => {
      console.debug(`Cache: Key "${key}" was deleted`);
    });

    this.cache.on('expired', (key: string, value: any) => {
      console.debug(`Cache: Key "${key}" has expired`);
    });

    this.cache.on('flush', () => {
      console.debug('Cache: All keys were flushed');
    });
  }

  private logCacheOperation(operation: string, key: string, success: boolean): void {
    const status = success ? 'HIT' : 'MISS';
    console.debug(`Cache ${operation} ${status}: "${key}"`);
  }
}
