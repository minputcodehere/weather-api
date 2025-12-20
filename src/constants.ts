export const WEATHER_ELEMENT_NAMES = {
  AVERAGE_TEMPERATURE: '平均溫度',
  MAX_TEMPERATURE: '最高溫度',
  MIN_TEMPERATURE: '最低溫度',
  HUMIDITY: '平均相對濕度',
  WIND_SPEED: '風速',
  WIND_DIRECTION: '風向',
  PRECIPITATION_PROBABILITY: '12小時降雨機率',
  WEATHER_PHENOMENON: '天氣現象',
  UV_INDEX: '紫外線指數',
  WEATHER_DESCRIPTION: '天氣預報綜合描述'
} as const;

export const API_CONFIG = {
  DEFAULT_ENDPOINT: 'https://opendata.cwa.gov.tw/fileapi/v1/opendataapi/F-D0047-091',
  DEFAULT_FORMAT: 'JSON'
} as const;

export const CACHE_CONFIG = {
  WEATHER_TTL: 300, // 5 minutes in seconds
  CITIES_TTL: 300,  // 5 minutes in seconds
  CHECK_PERIOD: 300, // 5 minutes in seconds
  MAX_KEYS: 1000     // Maximum number of cache entries
} as const;

export const ERROR_MESSAGES = {
  API_KEY_REQUIRED: 'CWB_API_KEY is required',
  CITY_NOT_FOUND: (cityName: string) => `City '${cityName}' not found`,
  INVALID_COORDINATE: (coordinate: string) => `Invalid coordinate: ${coordinate}`,
  NO_TEMPERATURE_DATA: 'No temperature data available',
  CITY_PARAMETER_REQUIRED: 'City parameter is required',
  CACHE_ERROR: (operation: string) => `Cache ${operation} operation failed`,
  UNKNOWN_ERROR: 'Unknown error occurred'
} as const;

export const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500
} as const;
