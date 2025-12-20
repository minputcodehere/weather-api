"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WeatherController = void 0;
const constants_1 = require("./constants");
class WeatherController {
    constructor(weatherService) {
        this.getAllWeather = async (req, res) => {
            try {
                const result = await this.weatherService.getAllWeatherData();
                this.sendSuccessResponse(res, result);
            }
            catch (error) {
                this.handleError(req, res, error);
            }
        };
        this.getCities = async (req, res) => {
            try {
                const cities = await this.weatherService.getCities();
                this.sendCitiesResponse(res, cities);
            }
            catch (error) {
                this.handleError(req, res, error);
            }
        };
        this.getCityWeather = async (req, res) => {
            try {
                const cityName = this.extractCityParameter(req);
                const cityWeather = await this.weatherService.getCityWeather(cityName);
                this.sendSuccessResponse(res, cityWeather);
            }
            catch (error) {
                this.handleError(req, res, error);
            }
        };
        this.weatherService = weatherService;
    }
    extractCityParameter(req) {
        const { city } = req.params;
        if (!city) {
            throw new Error(constants_1.ERROR_MESSAGES.CITY_PARAMETER_REQUIRED);
        }
        return decodeURIComponent(city);
    }
    sendSuccessResponse(res, data, meta) {
        const response = { success: true, data };
        if (meta)
            response.meta = meta;
        res.json(response);
    }
    sendCitiesResponse(res, cities) {
        this.sendSuccessResponse(res, cities, { total: cities.length });
    }
    handleError(req, res, error) {
        const errorMessage = this.extractErrorMessage(error);
        this.logError(req.path, errorMessage);
        const statusCode = this.determineStatusCode(errorMessage);
        this.sendErrorResponse(res, statusCode, errorMessage);
    }
    extractErrorMessage(error) {
        return error instanceof Error ? error.message : constants_1.ERROR_MESSAGES.UNKNOWN_ERROR;
    }
    logError(path, message) {
        console.error(`API Error on ${path}:`, message);
    }
    determineStatusCode(message) {
        if (message.includes('not found'))
            return constants_1.HTTP_STATUS.NOT_FOUND;
        if (message.includes('required') || message.includes('invalid'))
            return constants_1.HTTP_STATUS.BAD_REQUEST;
        return constants_1.HTTP_STATUS.INTERNAL_SERVER_ERROR;
    }
    sendErrorResponse(res, statusCode, message) {
        res.status(statusCode).json({
            success: false,
            error: message
        });
    }
}
exports.WeatherController = WeatherController;
