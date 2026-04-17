import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_PREFERENCES, UserPreferences, WeatherData } from '../constants/types';

const KEYS = {
  postcode: 'postcode',
  preferences: 'userPreferences',
  cachedWeather: 'cachedWeather',
  cachedWarnings: 'cachedWarnings',
  cachedLocation: 'cachedLocation',
} as const;

export async function getPostcode(): Promise<string | null> {
  return AsyncStorage.getItem(KEYS.postcode);
}

export async function setPostcode(postcode: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.postcode, postcode);
}

export async function getPreferences(): Promise<UserPreferences> {
  const raw = await AsyncStorage.getItem(KEYS.preferences);
  if (!raw) return DEFAULT_PREFERENCES;
  try {
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      categories: { ...DEFAULT_PREFERENCES.categories, ...parsed.categories },
      hasGarage: parsed.hasGarage ?? DEFAULT_PREFERENCES.hasGarage,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export async function setPreferences(prefs: UserPreferences): Promise<void> {
  await AsyncStorage.setItem(KEYS.preferences, JSON.stringify(prefs));
}

export async function cacheWeather(data: WeatherData): Promise<void> {
  await AsyncStorage.setItem(KEYS.cachedWeather, JSON.stringify(data));
}

export async function getCachedWeather(): Promise<WeatherData | null> {
  const raw = await AsyncStorage.getItem(KEYS.cachedWeather);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as WeatherData;
  } catch {
    return null;
  }
}

export async function cacheWarnings(warnings: unknown): Promise<void> {
  await AsyncStorage.setItem(KEYS.cachedWarnings, JSON.stringify(warnings));
}

export async function getCachedWarnings<T = unknown>(): Promise<T | null> {
  const raw = await AsyncStorage.getItem(KEYS.cachedWarnings);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function cacheLocation(location: unknown): Promise<void> {
  await AsyncStorage.setItem(KEYS.cachedLocation, JSON.stringify(location));
}

export async function getCachedLocation<T = unknown>(): Promise<T | null> {
  const raw = await AsyncStorage.getItem(KEYS.cachedLocation);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function clearCache(): Promise<void> {
  await AsyncStorage.multiRemove([
    KEYS.cachedWeather,
    KEYS.cachedWarnings,
    KEYS.cachedLocation,
  ]);
}

export const StorageKeys = KEYS;
