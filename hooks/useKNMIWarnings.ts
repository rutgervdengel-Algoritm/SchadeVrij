import { useCallback, useEffect, useState } from 'react';
import { KNMIWarning, WarningLevel } from '../constants/types';
import { provinceForPostcode } from '../utils/postcode';
import { cacheWarnings, getCachedWarnings } from '../utils/storage';
import { parseRss } from '../utils/xmlParser';

const RSS_URL = 'https://feeds.buienradar.nl/1.0/weatherwarnings';

function detectLevel(text: string): WarningLevel {
  const lower = text.toLowerCase();
  if (
    lower.includes('code rood') ||
    lower.includes('code red') ||
    lower.includes('rood')
  ) {
    return 'red';
  }
  if (
    lower.includes('code oranje') ||
    lower.includes('oranje') ||
    lower.includes('orange')
  ) {
    return 'orange';
  }
  return 'yellow';
}

function matchesRegion(itemText: string, province: string | null): boolean {
  if (!province) return true;
  const lower = itemText.toLowerCase();
  const provLower = province.toLowerCase();
  if (lower.includes(provLower)) return true;
  if (lower.includes('nederland') || lower.includes('landelijk')) return true;
  if (lower.includes('heel het land')) return true;
  return false;
}

async function fetchWarnings(postcode: string | null): Promise<KNMIWarning[]> {
  const response = await fetch(RSS_URL);
  if (!response.ok) {
    throw new Error(`KNMI-feed onbereikbaar (${response.status})`);
  }
  const xml = await response.text();
  const items = parseRss(xml);
  const province = postcode ? provinceForPostcode(postcode) : null;

  const warnings: KNMIWarning[] = [];
  for (const item of items) {
    const combined = `${item.title} ${item.description} ${item.category ?? ''}`;
    if (!matchesRegion(combined, province)) continue;
    warnings.push({
      title: item.title,
      description: item.description,
      level: detectLevel(combined),
      region: province ?? 'Nederland',
    });
  }
  return warnings;
}

export interface UseKNMIWarningsResult {
  warnings: KNMIWarning[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useKNMIWarnings(postcode: string | null): UseKNMIWarningsResult {
  const [warnings, setWarnings] = useState<KNMIWarning[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWarnings(postcode);
      setWarnings(data);
      await cacheWarnings(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Er ging iets mis';
      const cached = await getCachedWarnings<KNMIWarning[]>();
      if (cached) {
        setWarnings(cached);
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [postcode]);

  useEffect(() => {
    void load();
  }, [load]);

  return { warnings, loading, error, refresh: load };
}
