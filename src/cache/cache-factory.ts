import { ICache, CacheConfig } from './interfaces';
import { MemoryCacheService } from './memory-cache-svc';

/**
 * Cache factory for creating cache instances
 * Follows Factory pattern and Dependency Injection principles
 */
export class CacheFactory {
  /**
   * Create a memory cache instance
   */
  static createMemoryCache(config?: Partial<CacheConfig>): ICache {
    return new MemoryCacheService(config);
  }

  /**
   * Create a cache instance with weather-specific configuration
   */
  static createWeatherCache(): ICache {
    const weatherCacheConfig: Partial<CacheConfig> = {
      stdTTL: 300, // 5 minutes - good for weather data
      checkperiod: 300, // 5 minutes - check for expired entries
      useClones: false, // Better performance
      deleteOnExpire: true, // Clean up expired entries
      enableLegacyCallbacks: false // Use modern API
    };

    return this.createMemoryCache(weatherCacheConfig);
  }
}

/**
 * Cache key generator utility
 * Ensures consistent cache key naming
 */
export class CacheKeyGenerator {
  private static readonly PREFIX = 'weather_api';

  /**
   * Generate key for all weather data
   */
  static getAllWeatherDataKey(): string {
    return `${this.PREFIX}:all_weather_data`;
  }

  /**
   * Generate key for cities list
   */
  static getCitiesKey(): string {
    return `${this.PREFIX}:cities`;
  }

  /**
   * Generate key for specific city weather
   */
  static getCityWeatherKey(cityName: string): string {
    const normalizedCity = cityName.toLowerCase().trim();
    return `${this.PREFIX}:city:${normalizedCity}`;
  }

  /**
   * Generate key for cache stats
   */
  static getStatsKey(): string {
    return `${this.PREFIX}:stats`;
  }
}
