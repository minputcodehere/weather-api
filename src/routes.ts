import express from 'express';
import { WeatherController } from './controller';
import { CacheController } from './cache-controller';
import { WeatherService } from './weather';

export const createWeatherRouter = (): express.Router => {
  const apiKey = process.env.CWB_API_KEY;
  
  if (!apiKey) {
    throw new Error('CWB_API_KEY environment variable is required');
  }

  // Create shared WeatherService instance
  const weatherService = new WeatherService(apiKey);
  
  // Create controllers with shared service
  const weatherController = new WeatherController(weatherService);
  const cacheController = new CacheController(weatherService);
  
  const router = express.Router();

  // Weather endpoints
  router.get('/weather', weatherController.getAllWeather);
  router.get('/weather/cities', weatherController.getCities);
  router.get('/weather/:city', weatherController.getCityWeather);

  return router;
};
