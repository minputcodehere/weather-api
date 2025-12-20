"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createWeatherRouter = void 0;
const express_1 = __importDefault(require("express"));
const controller_1 = require("./controller");
const cache_controller_1 = require("./cache-controller");
const weather_1 = require("./weather");
const createWeatherRouter = () => {
    const apiKey = process.env.CWB_API_KEY;
    if (!apiKey) {
        throw new Error('CWB_API_KEY environment variable is required');
    }
    // Create shared WeatherService instance
    const weatherService = new weather_1.WeatherService(apiKey);
    // Create controllers with shared service
    const weatherController = new controller_1.WeatherController(weatherService);
    const cacheController = new cache_controller_1.CacheController(weatherService);
    const router = express_1.default.Router();
    // Weather endpoints
    router.get('/weather', weatherController.getAllWeather);
    router.get('/weather/cities', weatherController.getCities);
    router.get('/weather/:city', weatherController.getCityWeather);
    // Cache management endpoints
    router.get('/cache/stats', cacheController.getCacheStats);
    router.get('/cache/health', cacheController.getCacheHealth);
    router.post('/cache/clear', cacheController.clearCache);
    router.post('/cache/warmup', cacheController.warmUpCache);
    return router;
};
exports.createWeatherRouter = createWeatherRouter;
