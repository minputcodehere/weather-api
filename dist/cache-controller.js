"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CacheController = void 0;
const constants_1 = require("./constants");
/**
 * Cache management controller
 * Provides endpoints for cache monitoring and management
 */
class CacheController {
    constructor(weatherService) {
        /**
         * Get cache statistics
         */
        this.getCacheStats = async (req, res) => {
            try {
                const stats = this.weatherService.getCacheStats();
                const keys = this.weatherService.getCacheKeys();
                res.json({
                    success: true,
                    data: {
                        ...stats,
                        cacheKeys: keys,
                        lastUpdated: new Date().toISOString()
                    }
                });
            }
            catch (error) {
                this.handleError(res, error, 'Failed to get cache statistics');
            }
        };
        /**
         * Clear all cache entries
         */
        this.clearCache = async (req, res) => {
            try {
                this.weatherService.clearCache();
                res.json({
                    success: true,
                    data: {
                        message: 'Cache cleared successfully',
                        clearedAt: new Date().toISOString()
                    }
                });
            }
            catch (error) {
                this.handleError(res, error, 'Failed to clear cache');
            }
        };
        /**
         * Warm up cache by pre-loading data
         */
        this.warmUpCache = async (req, res) => {
            try {
                await this.weatherService.warmUpCache();
                res.json({
                    success: true,
                    data: {
                        message: 'Cache warmed up successfully',
                        warmedUpAt: new Date().toISOString()
                    }
                });
            }
            catch (error) {
                this.handleError(res, error, 'Failed to warm up cache');
            }
        };
        /**
         * Get cache health status
         */
        this.getCacheHealth = async (req, res) => {
            try {
                const stats = this.weatherService.getCacheStats();
                const keys = this.weatherService.getCacheKeys();
                const health = {
                    status: 'healthy',
                    cacheEnabled: true,
                    totalKeys: stats.keys,
                    hitRate: stats.hitRate,
                    lastCheck: new Date().toISOString(),
                    keyBreakdown: this.categorizeKeys(keys)
                };
                // Determine health status based on hit rate
                if (stats.hitRate < 50 && stats.hits + stats.misses > 10) {
                    health.status = 'warning';
                }
                else if (stats.hitRate < 25 && stats.hits + stats.misses > 20) {
                    health.status = 'unhealthy';
                }
                res.json({
                    success: true,
                    data: health
                });
            }
            catch (error) {
                this.handleError(res, error, 'Failed to get cache health');
            }
        };
        this.weatherService = weatherService;
    }
    categorizeKeys(keys) {
        const categories = {
            weather: 0,
            cities: 0,
            city: 0,
            other: 0
        };
        keys.forEach(key => {
            if (key.includes(':all_weather_data')) {
                categories.weather++;
            }
            else if (key.includes(':cities')) {
                categories.cities++;
            }
            else if (key.includes(':city:')) {
                categories.city++;
            }
            else {
                categories.other++;
            }
        });
        return categories;
    }
    handleError(res, error, defaultMessage) {
        const message = error instanceof Error ? error.message : defaultMessage;
        console.error(`Cache Controller Error: ${message}`);
        res.status(constants_1.HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
            success: false,
            error: message
        });
    }
}
exports.CacheController = CacheController;
