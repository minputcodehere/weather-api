export interface WeatherTimeData {
  StartTime: string;
  EndTime: string;
  ElementValue: Record<string, string>;
}

export interface WeatherElementCWA {
  ElementName: string;
  Time: WeatherTimeData[];
}

export interface LocationCWA {
  LocationName: string;
  Geocode: string;
  Latitude: string;
  Longitude: string;
  WeatherElement: WeatherElementCWA[];
}

export interface CWAApiResponse {
  cwaopendata: {
    Identifier: string;
    Sender: string;
    Sent: string;
    Status: string;
    Scope: string;
    MsgType: string;
    Dataid: string;
    Source: string;
    Dataset: {
      DatasetInfo: {
        DatasetDescription: string;
        DatasetLanguage: string;
        IssueTime: string;
        ValidTime: {
          StartTime: string;
          EndTime: string;
        };
        Update: string;
      };
      Locations: {
        LocationsName: string;
        Location: LocationCWA[];
      };
    };
  };
}

export interface ForecastPeriod {
  startTime: string;
  endTime: string;
  temperature: number;
  maxTemperature: number;
  minTemperature: number;
  humidity: number;
  windSpeed: string;
  windDirection: string;
  precipitationProbability: string;
  weather: string;
  weatherCode: string;
  uvIndex: string;
  uvLevel: string;
  description: string;
}

export interface WeatherData {
  locationName: string;
  geocode: string;
  latitude: number;
  longitude: number;
  forecast: ForecastPeriod[];
}

export interface City {
  value: string;
  label: string;
  country: string;
}

export interface WeatherApiResponse {
  data: WeatherData[];
}
