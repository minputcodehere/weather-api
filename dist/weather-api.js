"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WeatherAPI = void 0;
const axios_1 = __importDefault(require("axios"));
const constants_1 = require("./constants");
class WeatherAPI {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.apiEndpoint = this.getApiEndpoint();
    }
    async fetchWeatherData() {
        const url = this.buildApiUrl();
        try {
            const response = await axios_1.default.get(url);
            this.validateResponse(response.data);
            return response.data;
        }
        catch (error) {
            this.handleApiError(error);
        }
    }
    getApiEndpoint() {
        return process.env.CWA_API_ENDPOINT || constants_1.API_CONFIG.DEFAULT_ENDPOINT;
    }
    buildApiUrl() {
        return `${this.apiEndpoint}?Authorization=${this.apiKey}&format=${constants_1.API_CONFIG.DEFAULT_FORMAT}`;
    }
    handleApiError(error) {
        const message = axios_1.default.isAxiosError(error)
            ? `API request failed: ${error.message}`
            : 'Unknown API error occurred';
        throw new Error(message);
    }
    validateResponse(data) {
        this.validateBasicStructure(data);
        this.validateLocationData(data);
    }
    validateBasicStructure(data) {
        if (!data?.cwaopendata) {
            throw new Error('Invalid API response: missing cwaopendata');
        }
    }
    validateLocationData(data) {
        const hasValidLocationData = data.cwaopendata.Dataset?.Locations?.Location?.length > 0;
        if (!hasValidLocationData) {
            throw new Error('Invalid API response: no location data available');
        }
    }
}
exports.WeatherAPI = WeatherAPI;
