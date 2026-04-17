import { useCallback, useEffect, useState } from 'react';
import { GeocodingResult, WeatherData } from '../constants/types';
import { geocodePostcode } from '../utils/geocoding';
import {
  cacheLocation,
  cacheWeather,
  getCachedLocation,
  getCachedWeather,
} from '../utils/storage';

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

interface OpenMeteoForecastResponse {
  hourly: {
    time: string[];
    precipitation: number[];
    windspeed_10m: number[];
    weathercode: number[];
    temperature_2m: number[];
  };
  daily: {
    time: string[];
    precipitation_sum: number[];
    windspeed_10m_max: number[];
    weathercode: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
  current_weather?: {
    temperature: number;
    windspeed: number;
    weathercode: number;
  };
}

async function fetchForecast(lat: number, lon: number): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    hourly: 'precipitation,windspeed_10m,weathercode,temperature_2m',
    daily:
      'precipitation_sum,windspeed_10m_max,weathercode,temperature_2m_max,temperature_2m_min',
    current_weather: 'true',
    timezone: 'Europe/Amsterdam',
    forecast_days: '3',
  });

  const response = await fetch(`${FORECAST_URL}?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`Weer-API onbereikbaar (${response.status})`);
  }
  const data: OpenMeteoForecastResponse = await response.json();

  return {
    hourly: data.hourly,
    daily: data.daily,
    current: {
      temperature: data.current_weather?.temperature ?? data.hourly.temperature_2m[0] ?? 0,
      windspeed: data.current_weather?.windspeed ?? data.hourly.windspeed_10m[0] ?? 0,
      weathercode:
        data.current_weather?.weathercode ?? data.hourly.weathercode[0] ?? 0,
    },
    fetchedAt: Date.now(),
  };
}

export interface UseWeatherDataResult {
  weather: WeatherData | null;
  location: GeocodingResult | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  fromCache: boolean;
  refresh: () => Promise<void>;
}

export function useWeatherData(postcode: string | null): UseWeatherDataResult {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [location, setLocation] = useState<GeocodingResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState<boolean>(false);

  const load = useCallback(
    async (isRefresh = false) => {
      if (!postcode) {
        setLoading(false);
        return;
      }
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      try {
        const geo = await geocodePostcode(postcode);
        const data = await fetchForecast(geo.latitude, geo.longitude);
        setLocation(geo);
        setWeather(data);
        setFromCache(false);
        await cacheLocation(geo);
        await cacheWeather(data);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Er ging iets mis';
        const cachedWeather = await getCachedWeather();
        const cachedLocation = await getCachedLocation<GeocodingResult>();
        if (cachedWeather) {
          setWeather(cachedWeather);
          setFromCache(true);
        }
        if (cachedLocation) {
          setLocation(cachedLocation);
        }
        setError(message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [postcode],
  );

  useEffect(() => {
    void load(false);
  }, [load]);

  const refresh = useCallback(() => load(true), [load]);

  return { weather, location, loading, refreshing, error, fromCache, refresh };
}
