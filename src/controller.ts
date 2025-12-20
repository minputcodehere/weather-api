import { Request, Response } from 'express';
import { WeatherService } from './weather';
import { ERROR_MESSAGES, HTTP_STATUS } from './constants';

export class WeatherController {
  private readonly weatherService: WeatherService;

  constructor(weatherService: WeatherService) {
    this.weatherService = weatherService;
  }

  getAllWeather = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await this.weatherService.getAllWeatherData();
      this.sendSuccessResponse(res, result);
    } catch (error) {
      this.handleError(req, res, error);
    }
  };

  getCities = async (req: Request, res: Response): Promise<void> => {
    try {
      const cities = await this.weatherService.getCities();
      this.sendCitiesResponse(res, cities);
    } catch (error) {
      this.handleError(req, res, error);
    }
  };

  getCityWeather = async (req: Request, res: Response): Promise<void> => {
    try {
      const cityName = this.extractCityParameter(req);
      const cityWeather = await this.weatherService.getCityWeather(cityName);
      this.sendSuccessResponse(res, cityWeather);
    } catch (error) {
      this.handleError(req, res, error);
    }
  };

  private extractCityParameter(req: Request): string {
    const { city } = req.params;
    
    if (!city) {
      throw new Error(ERROR_MESSAGES.CITY_PARAMETER_REQUIRED);
    }
    
    return decodeURIComponent(city);
  }

  private sendSuccessResponse(res: Response, data: any, meta?: object): void {
    const response: any = { success: true, data };
    if (meta) response.meta = meta;
    res.json(response);
  }

  private sendCitiesResponse(res: Response, cities: any[]): void {
    this.sendSuccessResponse(res, cities, { total: cities.length });
  }

  private handleError(req: Request, res: Response, error: unknown): void {
    const errorMessage = this.extractErrorMessage(error);
    
    this.logError(req.path, errorMessage);
    
    const statusCode = this.determineStatusCode(errorMessage);
    this.sendErrorResponse(res, statusCode, errorMessage);
  }

  private extractErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : ERROR_MESSAGES.UNKNOWN_ERROR;
  }

  private logError(path: string, message: string): void {
    console.error(`API Error on ${path}:`, message);
  }

  private determineStatusCode(message: string): number {
    if (message.includes('not found')) return HTTP_STATUS.NOT_FOUND;
    if (message.includes('required') || message.includes('invalid')) return HTTP_STATUS.BAD_REQUEST;
    return HTTP_STATUS.INTERNAL_SERVER_ERROR;
  }

  private sendErrorResponse(res: Response, statusCode: number, message: string): void {
    res.status(statusCode).json({
      success: false,
      error: message
    });
  }
}
