export interface RssItem {
  title: string;
  description: string;
  category?: string;
  pubDate?: string;
  link?: string;
}

function decodeEntities(value: string): string {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(parseInt(code, 10)));
}

function stripCdata(value: string): string {
  return value.replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '');
}

function extractTag(source: string, tag: string): string | undefined {
  const pattern = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i');
  const match = source.match(pattern);
  if (!match) return undefined;
  return decodeEntities(stripCdata(match[1].trim()));
}

export function parseRss(xml: string): RssItem[] {
  const items: RssItem[] = [];
  const itemPattern = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let match: RegExpExecArray | null;
  while ((match = itemPattern.exec(xml)) !== null) {
    const block = match[1];
    const title = extractTag(block, 'title') ?? '';
    const description = extractTag(block, 'description') ?? '';
    const category = extractTag(block, 'category');
    const pubDate = extractTag(block, 'pubDate');
    const link = extractTag(block, 'link');
    items.push({ title, description, category, pubDate, link });
  }
  return items;
}
