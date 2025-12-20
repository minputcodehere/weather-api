import axios from 'axios';
import { CWAApiResponse } from './types';
import { API_CONFIG } from './constants';

export class WeatherAPI {
  private readonly apiKey: string;
  private readonly apiEndpoint: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    this.apiEndpoint = this.getApiEndpoint();
  }

  async fetchWeatherData(): Promise<CWAApiResponse> {
    const url = this.buildApiUrl();
    
    try {
      const response = await axios.get<CWAApiResponse>(url);
      this.validateResponse(response.data);
      return response.data;
    } catch (error) {
      this.handleApiError(error);
    }
  }

  private getApiEndpoint(): string {
    return process.env.CWA_API_ENDPOINT || API_CONFIG.DEFAULT_ENDPOINT;
  }

  private buildApiUrl(): string {
    return `${this.apiEndpoint}?Authorization=${this.apiKey}&format=${API_CONFIG.DEFAULT_FORMAT}`;
  }

  private handleApiError(error: unknown): never {
    const message = axios.isAxiosError(error) 
      ? `API request failed: ${error.message}` 
      : 'Unknown API error occurred';
    throw new Error(message);
  }

  private validateResponse(data: CWAApiResponse): void {
    this.validateBasicStructure(data);
    this.validateLocationData(data);
  }

  private validateBasicStructure(data: CWAApiResponse): void {
    if (!data?.cwaopendata) {
      throw new Error('Invalid API response: missing cwaopendata');
    }
  }

  private validateLocationData(data: CWAApiResponse): void {
    const hasValidLocationData = data.cwaopendata.Dataset?.Locations?.Location?.length > 0;
    
    if (!hasValidLocationData) {
      throw new Error('Invalid API response: no location data available');
    }
  }
}
