import { WeatherAPI } from './weather-api';
import { WeatherData, LocationCWA, WeatherElementCWA, ForecastPeriod, City, WeatherApiResponse } from './types';
import { WEATHER_ELEMENT_NAMES, ERROR_MESSAGES, CACHE_CONFIG } from './constants';
import { parseNumericValue, isCityMatch, getFirstElementValue, parseCoordinate } from './utils';
import { ICache, CacheFactory, CacheKeyGenerator } from './cache';

export class WeatherService {
  private readonly weatherAPI: WeatherAPI;
  private readonly cache: ICache;

  constructor(apiKey: string, cache?: ICache) {
    this.validateApiKey(apiKey);
    this.weatherAPI = new WeatherAPI(apiKey);
    this.cache = cache || CacheFactory.createWeatherCache();
  }

  async getAllWeatherData(): Promise<WeatherApiResponse> {
    const cacheKey = CacheKeyGenerator.getAllWeatherDataKey();
    
    // Try to get from cache first
    const cachedData = this.cache.get<WeatherApiResponse>(cacheKey);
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
    this.cache.set(cacheKey, result, CACHE_CONFIG.WEATHER_TTL);
    
    return result;
  }

  async getCities(): Promise<City[]> {
    const cacheKey = CacheKeyGenerator.getCitiesKey();
    
    // Try to get from cache first
    const cachedCities = this.cache.get<City[]>(cacheKey);
    if (cachedCities) {
      console.log('Cities list retrieved from cache');
      return cachedCities;
    }

    // Cache miss - get from weather data
    console.log('Cache miss - generating cities list from weather data');
    const { data } = await this.getAllWeatherData();
    const cities = this.transformLocationsToCities(data);
    
    // Store in cache with longer TTL (cities don't change often)
    this.cache.set(cacheKey, cities, CACHE_CONFIG.CITIES_TTL);
    
    return cities;
  }

  async getCityWeather(cityName: string): Promise<WeatherData> {
    const cacheKey = CacheKeyGenerator.getCityWeatherKey(cityName);
    
    // Try to get from cache first
    const cachedCityWeather = this.cache.get<WeatherData>(cacheKey);
    if (cachedCityWeather) {
      console.log(`Weather for ${cityName} retrieved from cache`);
      return cachedCityWeather;
    }

    // Cache miss - get from all weather data
    console.log(`Cache miss - fetching weather for ${cityName} from all data`);
    const { data } = await this.getAllWeatherData();
    const cityWeather = this.findCityWeatherData(data, cityName);
    
    // Store in cache
    this.cache.set(cacheKey, cityWeather, CACHE_CONFIG.WEATHER_TTL);
    
    return cityWeather;
  }

  /**
   * Clear all cache entries
   */
  clearCache(): void {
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
  getCacheKeys(): string[] {
    return this.cache.keys();
  }

  /**
   * Warm up cache by pre-loading weather data
   */
  async warmUpCache(): Promise<void> {
    try {
      console.log('Warming up cache...');
      await this.getAllWeatherData();
      await this.getCities();
      console.log('Cache warm-up completed');
    } catch (error) {
      console.error('Cache warm-up failed:', error);
    }
  }

  private validateApiKey(apiKey: string): void {
    if (!apiKey) {
      throw new Error(ERROR_MESSAGES.API_KEY_REQUIRED);
    }
  }

  private transformLocationsToCities(locations: WeatherData[]): City[] {
    return locations.map(location => ({
      value: location.locationName,
      label: location.locationName,
      country: 'TW'
    }));
  }

  private findCityWeatherData(locations: WeatherData[], cityName: string): WeatherData {
    const city = locations.find(location =>
      isCityMatch(location.locationName, cityName)
    );

    if (!city) {
      throw new Error(ERROR_MESSAGES.CITY_NOT_FOUND(cityName));
    }

    return city;
  }

  private processAllLocations(locations: LocationCWA[]): WeatherData[] {
    const processedData: WeatherData[] = [];

    locations.forEach(location => {
      try {
        const processedLocation = this.processLocationData(location);
        processedData.push(processedLocation);
      } catch (error) {
        this.logProcessingError(location.LocationName, error);
      }
    });

    return processedData;
  }

  private logProcessingError(locationName: string, error: unknown): void {
    console.warn(`Failed to process location ${locationName}:`, error);
  }

  private processLocationData(location: LocationCWA): WeatherData {
    const forecast = this.extractForecastData(location.WeatherElement);

    return {
      locationName: location.LocationName,
      geocode: location.Geocode,
      latitude: parseCoordinate(location.Latitude),
      longitude: parseCoordinate(location.Longitude),
      forecast
    };
  }

  private extractForecastData(weatherElements: WeatherElementCWA[]): ForecastPeriod[] {
    const temperatureElement = this.findTemperatureElement(weatherElements);
    
    if (!temperatureElement?.Time) {
      throw new Error(ERROR_MESSAGES.NO_TEMPERATURE_DATA);
    }

    return temperatureElement.Time.map((time, index) => 
      this.createForecastPeriod(weatherElements, time, index)
    );
  }

  private findTemperatureElement(weatherElements: WeatherElementCWA[]): WeatherElementCWA | undefined {
    return weatherElements.find(element => element.ElementName === WEATHER_ELEMENT_NAMES.AVERAGE_TEMPERATURE);
  }

  private createForecastPeriod(
    weatherElements: WeatherElementCWA[], 
    time: any, 
    index: number
  ): ForecastPeriod {
    return {
      startTime: time.StartTime,
      endTime: time.EndTime,
      temperature: this.extractNumericWeatherValue(weatherElements, WEATHER_ELEMENT_NAMES.AVERAGE_TEMPERATURE, index),
      maxTemperature: this.extractNumericWeatherValue(weatherElements, WEATHER_ELEMENT_NAMES.MAX_TEMPERATURE, index),
      minTemperature: this.extractNumericWeatherValue(weatherElements, WEATHER_ELEMENT_NAMES.MIN_TEMPERATURE, index),
      humidity: this.extractNumericWeatherValue(weatherElements, WEATHER_ELEMENT_NAMES.HUMIDITY, index),
      windSpeed: this.extractStringWeatherValue(weatherElements, WEATHER_ELEMENT_NAMES.WIND_SPEED, index),
      windDirection: this.extractStringWeatherValue(weatherElements, WEATHER_ELEMENT_NAMES.WIND_DIRECTION, index),
      precipitationProbability: this.extractStringWeatherValue(weatherElements, WEATHER_ELEMENT_NAMES.PRECIPITATION_PROBABILITY, index),
      weather: this.extractStringWeatherValue(weatherElements, WEATHER_ELEMENT_NAMES.WEATHER_PHENOMENON, index),
      weatherCode: this.extractWeatherCode(weatherElements, index),
      uvIndex: this.extractStringWeatherValue(weatherElements, WEATHER_ELEMENT_NAMES.UV_INDEX, index),
      uvLevel: this.extractUVLevel(weatherElements, index),
      description: this.extractStringWeatherValue(weatherElements, WEATHER_ELEMENT_NAMES.WEATHER_DESCRIPTION, index)
    };
  }

  private extractStringWeatherValue(elements: WeatherElementCWA[], elementName: string, timeIndex = 0): string {
    const element = elements.find(e => e.ElementName === elementName);
    if (!element?.Time?.[timeIndex]?.ElementValue) {
      return 'N/A';
    }

    const elementValue = element.Time[timeIndex].ElementValue;
    return getFirstElementValue(elementValue);
  }

  private extractNumericWeatherValue(elements: WeatherElementCWA[], elementName: string, timeIndex = 0): number {
    const stringValue = this.extractStringWeatherValue(elements, elementName, timeIndex);
    return parseNumericValue(stringValue);
  }

  private extractWeatherCode(elements: WeatherElementCWA[], timeIndex = 0): string {
    const element = elements.find(e => e.ElementName === WEATHER_ELEMENT_NAMES.WEATHER_PHENOMENON);
    if (!element?.Time?.[timeIndex]?.ElementValue) {
      return 'N/A';
    }

    const elementValue = element.Time[timeIndex].ElementValue;
    return elementValue['WeatherCode'] || 'N/A';
  }

  private extractUVLevel(elements: WeatherElementCWA[], timeIndex = 0): string {
    const element = elements.find(e => e.ElementName === WEATHER_ELEMENT_NAMES.UV_INDEX);
    if (!element?.Time?.[timeIndex]?.ElementValue) {
      return 'N/A';
    }

    const elementValue = element.Time[timeIndex].ElementValue;
    return elementValue['UVExposureLevel'] || 'N/A';
  }
}
