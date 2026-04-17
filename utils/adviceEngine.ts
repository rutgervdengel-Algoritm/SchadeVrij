import { ADVICE_MATRIX } from '../constants/advice';
import {
  AdviceCardData,
  ConditionKey,
  KNMIWarning,
  UserPreferences,
  WeatherData,
} from '../constants/types';

export interface ActiveConditions {
  hagel: boolean;
  storm: boolean;
  wateroverlast: boolean;
  gladheid: boolean;
  hitte: boolean;
  onweer: boolean;
}

export function detectConditions(
  weather: WeatherData,
  warnings: KNMIWarning[],
): ActiveConditions {
  const warningsText = warnings
    .map((w) => `${w.title} ${w.description}`.toLowerCase())
    .join(' ');

  const weatherCodes = [
    ...weather.hourly.weathercode.slice(0, 24),
    ...weather.daily.weathercode.slice(0, 2),
  ];
  const has = (codes: number[]) =>
    weatherCodes.some((c) => codes.includes(c));

  const hagel = has([96, 99]) || warningsText.includes('hagel');
  const onweer = has([95, 96, 99]) || warningsText.includes('onweer');

  const maxWind = Math.max(
    0,
    ...weather.hourly.windspeed_10m.slice(0, 24),
    ...weather.daily.windspeed_10m_max.slice(0, 2),
  );
  const storm = maxWind > 75 || warningsText.includes('storm');

  const maxPrecipDay = Math.max(
    0,
    ...weather.daily.precipitation_sum.slice(0, 2),
  );
  const wateroverlast =
    maxPrecipDay > 20 ||
    warningsText.includes('regen') ||
    warningsText.includes('wateroverlast');

  const hours = weather.hourly.time.length;
  const temps = weather.hourly.temperature_2m.slice(0, Math.min(24, hours));
  const precip = weather.hourly.precipitation.slice(0, Math.min(24, hours));
  const hasFreezingPrecip = temps.some(
    (t, i) => t < 2 && (precip[i] ?? 0) > 0.1,
  );
  const gladheid = hasFreezingPrecip || warningsText.includes('gladheid');

  const dailyMax = weather.daily.temperature_2m_max.slice(0, 3);
  const hotDays = dailyMax.filter((t) => t > 30).length;
  const hitte = hotDays >= 2;

  return { hagel, storm, wateroverlast, gladheid, hitte, onweer };
}

export function selectAdvice(
  conditions: ActiveConditions,
  preferences: UserPreferences,
): AdviceCardData[] {
  const activeConditions = (Object.keys(conditions) as ConditionKey[]).filter(
    (key) => conditions[key],
  );

  return ADVICE_MATRIX.filter((card) => {
    if (!activeConditions.includes(card.condition)) return false;
    if (!preferences.categories[card.category]) return false;
    if (card.requiresGarage && !preferences.hasGarage) return false;
    if (card.requiresNoGarage && preferences.hasGarage) return false;
    return true;
  }).sort((a, b) => {
    const order: Record<string, number> = {
      critical: 0,
      warning: 1,
      info: 2,
    };
    return order[a.urgency] - order[b.urgency];
  });
}

export function summarizeWeather(weather: WeatherData): {
  temperature: number;
  windspeed: number;
  weathercode: number;
  precipitation: number;
} {
  const { hourly } = weather;
  const now = new Date();
  const nowIso = now.toISOString().slice(0, 13);

  let idx = hourly.time.findIndex((t) => t.startsWith(nowIso));
  if (idx === -1) idx = 0;

  return {
    temperature: hourly.temperature_2m[idx] ?? weather.current.temperature,
    windspeed: hourly.windspeed_10m[idx] ?? weather.current.windspeed,
    weathercode: hourly.weathercode[idx] ?? weather.current.weathercode,
    precipitation: hourly.precipitation[idx] ?? 0,
  };
}

export function weatherCodeToIcon(code: number): string {
  if (code === 0) return '☀️';
  if (code >= 1 && code <= 3) return '⛅';
  if (code === 45 || code === 48) return '🌫️';
  if (code >= 51 && code <= 57) return '🌦️';
  if (code >= 61 && code <= 67) return '🌧️';
  if (code >= 71 && code <= 77) return '❄️';
  if (code >= 80 && code <= 82) return '🌧️';
  if (code >= 85 && code <= 86) return '🌨️';
  if (code === 95) return '⛈️';
  if (code === 96 || code === 99) return '⛈️';
  return '🌡️';
}

export function weatherCodeToLabel(code: number): string {
  if (code === 0) return 'Zonnig';
  if (code >= 1 && code <= 3) return 'Bewolkt';
  if (code === 45 || code === 48) return 'Mist';
  if (code >= 51 && code <= 57) return 'Motregen';
  if (code >= 61 && code <= 67) return 'Regen';
  if (code >= 71 && code <= 77) return 'Sneeuw';
  if (code >= 80 && code <= 82) return 'Buien';
  if (code >= 85 && code <= 86) return 'Sneeuwbuien';
  if (code === 95) return 'Onweer';
  if (code === 96 || code === 99) return 'Onweer met hagel';
  return 'Onbekend';
}
