export function withMediaVersion(
  url?: string,
  version?: string | number | null
): string {
  const clean = typeof url === 'string' ? url.trim() : '';
  if (!clean) return '';
  if (version === undefined || version === null || version === '') return clean;

  let stamp: string;
  if (typeof version === 'number' && Number.isFinite(version)) {
    stamp = String(version);
  } else {
    const parsed = Date.parse(String(version));
    stamp = Number.isFinite(parsed) ? String(parsed) : String(version).trim();
  }

  if (!stamp) return clean;

  try {
    const parsedUrl = new URL(clean);
    parsedUrl.searchParams.set('_mv', stamp);
    return parsedUrl.toString();
  } catch {
    const sep = clean.includes('?') ? '&' : '?';
    return `${clean}${sep}_mv=${encodeURIComponent(stamp)}`;
  }
}
