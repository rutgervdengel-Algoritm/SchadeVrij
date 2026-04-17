export type UrgencyLevel = 'info' | 'warning' | 'critical';

export type Category = 'Auto' | 'Woning' | 'Tuin' | 'Boot' | 'Zonnepanelen';

export type WarningLevel = 'yellow' | 'orange' | 'red';

export type ConditionKey =
  | 'hagel'
  | 'storm'
  | 'wateroverlast'
  | 'gladheid'
  | 'hitte'
  | 'onweer';

export interface AdviceCardData {
  id: string;
  category: Category;
  icon: string;
  text: string;
  urgency: UrgencyLevel;
  timing: string;
  condition: ConditionKey;
  requiresGarage?: boolean;
  requiresNoGarage?: boolean;
}

export interface UserPreferences {
  categories: {
    Auto: boolean;
    Woning: boolean;
    Tuin: boolean;
    Boot: boolean;
    Zonnepanelen: boolean;
  };
  hasGarage: boolean;
}

export interface GeocodingResult {
  latitude: number;
  longitude: number;
  name: string;
  admin1?: string;
}

export interface HourlyWeather {
  time: string[];
  precipitation: number[];
  windspeed_10m: number[];
  weathercode: number[];
  temperature_2m: number[];
}

export interface DailyWeather {
  time: string[];
  precipitation_sum: number[];
  windspeed_10m_max: number[];
  weathercode: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
}

export interface WeatherData {
  hourly: HourlyWeather;
  daily: DailyWeather;
  current: {
    temperature: number;
    windspeed: number;
    weathercode: number;
  };
  fetchedAt: number;
}

export interface KNMIWarning {
  title: string;
  description: string;
  level: WarningLevel;
  region: string;
}

export interface StoredData {
  postcode: string | null;
  preferences: UserPreferences;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  categories: {
    Auto: true,
    Woning: true,
    Tuin: true,
    Boot: false,
    Zonnepanelen: false,
  },
  hasGarage: false,
};
