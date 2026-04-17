import { GeocodingResult } from '../constants/types';
import { getPostcodeDigits } from './postcode';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

interface OpenMeteoGeocodingResponse {
  results?: Array<{
    latitude: number;
    longitude: number;
    name: string;
    admin1?: string;
    country_code?: string;
    postcodes?: string[];
  }>;
}

export async function geocodePostcode(postcode: string): Promise<GeocodingResult> {
  const query = getPostcodeDigits(postcode);
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(query)}&country=NL&count=5&language=nl&format=json`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Geocoding request failed (${response.status})`);
  }
  const data: OpenMeteoGeocodingResponse = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error('Postcode niet gevonden, probeer opnieuw');
  }

  const nlMatches = data.results.filter((r) => r.country_code === 'NL');
  const chosen = nlMatches[0] ?? data.results[0];

  return {
    latitude: chosen.latitude,
    longitude: chosen.longitude,
    name: chosen.name,
    admin1: chosen.admin1,
  };
}
