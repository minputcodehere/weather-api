"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WeatherService = void 0;
const weather_api_1 = require("./weather-api");
const constants_1 = require("./constants");
const utils_1 = require("./utils");
const cache_1 = require("./cache");
class WeatherService {
    constructor(apiKey, cache) {
        this.validateApiKey(apiKey);
        this.weatherAPI = new weather_api_1.WeatherAPI(apiKey);
        this.cache = cache || cache_1.CacheFactory.createWeatherCache();
    }
    async getAllWeatherData() {
        const cacheKey = cache_1.CacheKeyGenerator.getAllWeatherDataKey();
        // Try to get from cache first
        const cachedData = this.cache.get(cacheKey);
        if (cachedData) {
            console.log('Weather data retrieved from cache');
            return cachedData;
        }
        // Cache miss - fetch from API
        console.log('Cache miss - fetching weather data from API');
        const apiResponse = await this.weatherAPI.fetchWeatherData();
        const processedData = this.processAllLocations(apiResponse.cwaopendata.Dataset.Locations.Location);
        const result = { data: processedData };
        // Store in cache with weather-specific TTL
        this.cache.set(cacheKey, result, constants_1.CACHE_CONFIG.WEATHER_TTL);
        return result;
    }
    async getCities() {
        const cacheKey = cache_1.CacheKeyGenerator.getCitiesKey();
        // Try to get from cache first
        const cachedCities = this.cache.get(cacheKey);
        if (cachedCities) {
            console.log('Cities list retrieved from cache');
            return cachedCities;
        }
        // Cache miss - get from weather data
        console.log('Cache miss - generating cities list from weather data');
        const { data } = await this.getAllWeatherData();
        const cities = this.transformLocationsToCities(data);
        // Store in cache with longer TTL (cities don't change often)
        this.cache.set(cacheKey, cities, constants_1.CACHE_CONFIG.CITIES_TTL);
        return cities;
    }
    async getCityWeather(cityName) {
        const cacheKey = cache_1.CacheKeyGenerator.getCityWeatherKey(cityName);
        // Try to get from cache first
        const cachedCityWeather = this.cache.get(cacheKey);
        if (cachedCityWeather) {
            console.log(`Weather for ${cityName} retrieved from cache`);
            return cachedCityWeather;
        }
        // Cache miss - get from all weather data
        console.log(`Cache miss - fetching weather for ${cityName} from all data`);
        const { data } = await this.getAllWeatherData();
        const cityWeather = this.findCityWeatherData(data, cityName);
        // Store in cache
        this.cache.set(cacheKey, cityWeather, constants_1.CACHE_CONFIG.WEATHER_TTL);
        return cityWeather;
    }
    /**
     * Clear all cache entries
     */
    clearCache() {
        this.cache.flushAll();
        console.log('All weather cache cleared');
    }
    /**
     * Get cache statistics for monitoring
     */
    getCacheStats() {
        return this.cache.getStats();
    }
    /**
     * Get all cache keys
     */
    getCacheKeys() {
        return this.cache.keys();
    }
    /**
     * Warm up cache by pre-loading weather data
     */
    async warmUpCache() {
        try {
            console.log('Warming up cache...');
            await this.getAllWeatherData();
            await this.getCities();
            console.log('Cache warm-up completed');
        }
        catch (error) {
            console.error('Cache warm-up failed:', error);
        }
    }
    validateApiKey(apiKey) {
        if (!apiKey) {
            throw new Error(constants_1.ERROR_MESSAGES.API_KEY_REQUIRED);
        }
    }
    transformLocationsToCities(locations) {
        return locations.map(location => ({
            value: location.locationName,
            label: location.locationName,
            country: 'TW'
        }));
    }
    findCityWeatherData(locations, cityName) {
        const city = locations.find(location => (0, utils_1.isCityMatch)(location.locationName, cityName));
        if (!city) {
            throw new Error(constants_1.ERROR_MESSAGES.CITY_NOT_FOUND(cityName));
        }
        return city;
    }
    processAllLocations(locations) {
        const processedData = [];
        locations.forEach(location => {
            try {
                const processedLocation = this.processLocationData(location);
                processedData.push(processedLocation);
            }
            catch (error) {
                this.logProcessingError(location.LocationName, error);
            }
        });
        return processedData;
    }
    logProcessingError(locationName, error) {
        console.warn(`Failed to process location ${locationName}:`, error);
    }
    processLocationData(location) {
        const forecast = this.extractForecastData(location.WeatherElement);
        return {
            locationName: location.LocationName,
            geocode: location.Geocode,
            latitude: (0, utils_1.parseCoordinate)(location.Latitude),
            longitude: (0, utils_1.parseCoordinate)(location.Longitude),
            forecast
        };
    }
    extractForecastData(weatherElements) {
        const temperatureElement = this.findTemperatureElement(weatherElements);
        if (!temperatureElement?.Time) {
            throw new Error(constants_1.ERROR_MESSAGES.NO_TEMPERATURE_DATA);
        }
        return temperatureElement.Time.map((time, index) => this.createForecastPeriod(weatherElements, time, index));
    }
    findTemperatureElement(weatherElements) {
        return weatherElements.find(element => element.ElementName === constants_1.WEATHER_ELEMENT_NAMES.AVERAGE_TEMPERATURE);
    }
    createForecastPeriod(weatherElements, time, index) {
        return {
            startTime: time.StartTime,
            endTime: time.EndTime,
            temperature: this.extractNumericWeatherValue(weatherElements, constants_1.WEATHER_ELEMENT_NAMES.AVERAGE_TEMPERATURE, index),
            maxTemperature: this.extractNumericWeatherValue(weatherElements, constants_1.WEATHER_ELEMENT_NAMES.MAX_TEMPERATURE, index),
            minTemperature: this.extractNumericWeatherValue(weatherElements, constants_1.WEATHER_ELEMENT_NAMES.MIN_TEMPERATURE, index),
            humidity: this.extractNumericWeatherValue(weatherElements, constants_1.WEATHER_ELEMENT_NAMES.HUMIDITY, index),
            windSpeed: this.extractStringWeatherValue(weatherElements, constants_1.WEATHER_ELEMENT_NAMES.WIND_SPEED, index),
            windDirection: this.extractStringWeatherValue(weatherElements, constants_1.WEATHER_ELEMENT_NAMES.WIND_DIRECTION, index),
            precipitationProbability: this.extractStringWeatherValue(weatherElements, constants_1.WEATHER_ELEMENT_NAMES.PRECIPITATION_PROBABILITY, index),
            weather: this.extractStringWeatherValue(weatherElements, constants_1.WEATHER_ELEMENT_NAMES.WEATHER_PHENOMENON, index),
            weatherCode: this.extractWeatherCode(weatherElements, index),
            uvIndex: this.extractStringWeatherValue(weatherElements, constants_1.WEATHER_ELEMENT_NAMES.UV_INDEX, index),
            uvLevel: this.extractUVLevel(weatherElements, index),
            description: this.extractStringWeatherValue(weatherElements, constants_1.WEATHER_ELEMENT_NAMES.WEATHER_DESCRIPTION, index)
        };
    }
    extractStringWeatherValue(elements, elementName, timeIndex = 0) {
        const element = elements.find(e => e.ElementName === elementName);
        if (!element?.Time?.[timeIndex]?.ElementValue) {
            return 'N/A';
        }
        const elementValue = element.Time[timeIndex].ElementValue;
        return (0, utils_1.getFirstElementValue)(elementValue);
    }
    extractNumericWeatherValue(elements, elementName, timeIndex = 0) {
        const stringValue = this.extractStringWeatherValue(elements, elementName, timeIndex);
        return (0, utils_1.parseNumericValue)(stringValue);
    }
    extractWeatherCode(elements, timeIndex = 0) {
        const element = elements.find(e => e.ElementName === constants_1.WEATHER_ELEMENT_NAMES.WEATHER_PHENOMENON);
        if (!element?.Time?.[timeIndex]?.ElementValue) {
            return 'N/A';
        }
        const elementValue = element.Time[timeIndex].ElementValue;
        return elementValue['WeatherCode'] || 'N/A';
    }
    extractUVLevel(elements, timeIndex = 0) {
        const element = elements.find(e => e.ElementName === constants_1.WEATHER_ELEMENT_NAMES.UV_INDEX);
        if (!element?.Time?.[timeIndex]?.ElementValue) {
            return 'N/A';
        }
        const elementValue = element.Time[timeIndex].ElementValue;
        return elementValue['UVExposureLevel'] || 'N/A';
    }
}
exports.WeatherService = WeatherService;
