export function normalizePostcode(input: string): string {
  return input.replace(/\s+/g, '').toUpperCase();
}

export function isValidDutchPostcode(input: string): boolean {
  const normalized = normalizePostcode(input);
  return /^\d{4}$/.test(normalized) || /^\d{4}[A-Z]{2}$/.test(normalized);
}

export function getPostcodeDigits(input: string): string {
  return normalizePostcode(input).substring(0, 4);
}

const PROVINCE_BY_PREFIX: Array<{ min: number; max: number; province: string }> = [
  { min: 1000, max: 1299, province: 'Noord-Holland' },
  { min: 1300, max: 1379, province: 'Flevoland' },
  { min: 1380, max: 1384, province: 'Utrecht' },
  { min: 1390, max: 1424, province: 'Noord-Holland' },
  { min: 1430, max: 1445, province: 'Noord-Holland' },
  { min: 1450, max: 1474, province: 'Noord-Holland' },
  { min: 1500, max: 1991, province: 'Noord-Holland' },
  { min: 2000, max: 2899, province: 'Zuid-Holland' },
  { min: 2900, max: 3299, province: 'Zuid-Holland' },
  { min: 3300, max: 3399, province: 'Zuid-Holland' },
  { min: 3400, max: 3799, province: 'Utrecht' },
  { min: 3800, max: 3899, province: 'Utrecht' },
  { min: 3900, max: 4299, province: 'Utrecht' },
  { min: 4300, max: 4699, province: 'Zeeland' },
  { min: 4700, max: 4899, province: 'Noord-Brabant' },
  { min: 4900, max: 5299, province: 'Noord-Brabant' },
  { min: 5300, max: 5699, province: 'Noord-Brabant' },
  { min: 5700, max: 5799, province: 'Noord-Brabant' },
  { min: 5800, max: 5899, province: 'Limburg' },
  { min: 5900, max: 6599, province: 'Limburg' },
  { min: 6600, max: 6799, province: 'Gelderland' },
  { min: 6800, max: 7399, province: 'Gelderland' },
  { min: 7400, max: 7799, province: 'Overijssel' },
  { min: 7800, max: 7899, province: 'Drenthe' },
  { min: 7900, max: 7999, province: 'Drenthe' },
  { min: 8000, max: 8299, province: 'Overijssel' },
  { min: 8300, max: 8399, province: 'Flevoland' },
  { min: 8400, max: 8499, province: 'Friesland' },
  { min: 8500, max: 8599, province: 'Friesland' },
  { min: 8600, max: 8799, province: 'Friesland' },
  { min: 8800, max: 8899, province: 'Friesland' },
  { min: 8900, max: 9299, province: 'Friesland' },
  { min: 9300, max: 9499, province: 'Drenthe' },
  { min: 9500, max: 9699, province: 'Groningen' },
  { min: 9700, max: 9999, province: 'Groningen' },
];

export function provinceForPostcode(postcode: string): string | null {
  const digits = parseInt(getPostcodeDigits(postcode), 10);
  if (Number.isNaN(digits)) return null;
  const match = PROVINCE_BY_PREFIX.find(
    (entry) => digits >= entry.min && digits <= entry.max,
  );
  return match ? match.province : null;
}
