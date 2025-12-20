"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CacheKeyGenerator = exports.CacheFactory = void 0;
const memory_cache_service_1 = require("./memory-cache.service");
/**
 * Cache factory for creating cache instances
 * Follows Factory pattern and Dependency Injection principles
 */
class CacheFactory {
    /**
     * Create a memory cache instance
     */
    static createMemoryCache(config) {
        return new memory_cache_service_1.MemoryCacheService(config);
    }
    /**
     * Create a cache instance with weather-specific configuration
     */
    static createWeatherCache() {
        const weatherCacheConfig = {
            stdTTL: 1200, // 20 minutes - good for weather data
            checkperiod: 600, // 10 minutes - check for expired entries
            useClones: false, // Better performance
            deleteOnExpire: true, // Clean up expired entries
            enableLegacyCallbacks: false // Use modern API
        };
        return this.createMemoryCache(weatherCacheConfig);
    }
}
exports.CacheFactory = CacheFactory;
/**
 * Cache key generator utility
 * Ensures consistent cache key naming
 */
class CacheKeyGenerator {
    /**
     * Generate key for all weather data
     */
    static getAllWeatherDataKey() {
        return `${this.PREFIX}:all_weather_data`;
    }
    /**
     * Generate key for cities list
     */
    static getCitiesKey() {
        return `${this.PREFIX}:cities`;
    }
    /**
     * Generate key for specific city weather
     */
    static getCityWeatherKey(cityName) {
        const normalizedCity = cityName.toLowerCase().trim();
        return `${this.PREFIX}:city:${normalizedCity}`;
    }
    /**
     * Generate key for cache stats
     */
    static getStatsKey() {
        return `${this.PREFIX}:stats`;
    }
}
exports.CacheKeyGenerator = CacheKeyGenerator;
CacheKeyGenerator.PREFIX = 'weather_api';
