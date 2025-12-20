"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemoryCacheService = void 0;
const node_cache_1 = __importDefault(require("node-cache"));
/**
 * Memory cache implementation using node-cache
 * Follows Clean Architecture principles with dependency injection
 */
class MemoryCacheService {
    constructor(config = {}) {
        this.config = {
            stdTTL: config.stdTTL ?? 1200, // 20 minutes default
            checkperiod: config.checkperiod ?? 600, // 10 minutes default
            useClones: config.useClones ?? false,
            deleteOnExpire: config.deleteOnExpire ?? true,
            enableLegacyCallbacks: config.enableLegacyCallbacks ?? false,
        };
        this.cache = new node_cache_1.default(this.config);
        this.setupEventHandlers();
    }
    get(key) {
        try {
            const value = this.cache.get(key);
            this.logCacheOperation('GET', key, value !== undefined);
            return value;
        }
        catch (error) {
            console.error(`Cache GET error for key "${key}":`, error);
            return undefined;
        }
    }
    set(key, value, ttlSeconds) {
        try {
            const success = ttlSeconds !== undefined
                ? this.cache.set(key, value, ttlSeconds)
                : this.cache.set(key, value);
            this.logCacheOperation('SET', key, success);
            return success;
        }
        catch (error) {
            console.error(`Cache SET error for key "${key}":`, error);
            return false;
        }
    }
    has(key) {
        try {
            return this.cache.has(key);
        }
        catch (error) {
            console.error(`Cache HAS error for key "${key}":`, error);
            return false;
        }
    }
    del(key) {
        try {
            const deletedCount = this.cache.del(key);
            this.logCacheOperation('DELETE', key, deletedCount > 0);
            return deletedCount;
        }
        catch (error) {
            console.error(`Cache DELETE error for key "${key}":`, error);
            return 0;
        }
    }
    flushAll() {
        try {
            this.cache.flushAll();
            console.log('Cache: All entries flushed');
        }
        catch (error) {
            console.error('Cache FLUSH_ALL error:', error);
        }
    }
    getStats() {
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
        }
        catch (error) {
            console.error('Cache STATS error:', error);
            return { keys: 0, hits: 0, misses: 0, hitRate: 0 };
        }
    }
    keys() {
        try {
            return this.cache.keys();
        }
        catch (error) {
            console.error('Cache KEYS error:', error);
            return [];
        }
    }
    /**
     * Get cache configuration
     */
    getConfig() {
        return { ...this.config };
    }
    /**
     * Get remaining TTL for a key
     */
    getTtl(key) {
        try {
            return this.cache.getTtl(key) || 0;
        }
        catch (error) {
            console.error(`Cache GET_TTL error for key "${key}":`, error);
            return 0;
        }
    }
    setupEventHandlers() {
        this.cache.on('set', (key, value) => {
            console.debug(`Cache: Key "${key}" was set`);
        });
        this.cache.on('del', (key, value) => {
            console.debug(`Cache: Key "${key}" was deleted`);
        });
        this.cache.on('expired', (key, value) => {
            console.debug(`Cache: Key "${key}" has expired`);
        });
        this.cache.on('flush', () => {
            console.debug('Cache: All keys were flushed');
        });
    }
    logCacheOperation(operation, key, success) {
        const status = success ? 'HIT' : 'MISS';
        console.debug(`Cache ${operation} ${status}: "${key}"`);
    }
}
exports.MemoryCacheService = MemoryCacheService;
