import { NAVIGATION_ROUTES } from '@/constants/app';

const newsDateFormatter = new Intl.DateTimeFormat('nl-NL', {
  dateStyle: 'long',
  timeZone: 'Europe/Amsterdam',
});

const fileSizeFormatter = new Intl.NumberFormat('nl-NL', {
  maximumFractionDigits: 1,
});

const BYTES_PER_KB = 1024;
const BYTES_PER_MB = BYTES_PER_KB * 1024;

/** Formats an ISO date as a Dutch long date in Amsterdam time, e.g. "10 december 2026". */
export function formatNewsDate(iso: string): string {
  return newsDateFormatter.format(new Date(iso));
}

/** Formats a byte count as "1,2 MB", or in KB below 1 MB. */
export function formatFileSize(bytes: number): string {
  const kilobytes = bytes / BYTES_PER_KB;
  // Rounding can push e.g. 1023,96 KB up to "1.024 KB"; show that as MB.
  if (bytes >= BYTES_PER_MB || Math.round(kilobytes * 10) / 10 >= 1024) {
    return `${fileSizeFormatter.format(bytes / BYTES_PER_MB)} MB`;
  }
  return `${fileSizeFormatter.format(kilobytes)} KB`;
}

/**
 * Builds a link to the news overview. Page 1 omits `pagina`, and the link
 * jumps to the posts section.
 */
export function buildNewsListHref({
  categorie,
  pagina,
}: {
  categorie?: string | undefined;
  pagina?: number | undefined;
} = {}): string {
  const params = new URLSearchParams();
  if (categorie) params.set('categorie', categorie);
  if (pagina !== undefined && pagina > 1) params.set('pagina', String(pagina));

  const query = params.toString();
  return `${NAVIGATION_ROUTES.news}${query ? `?${query}` : ''}#berichten`;
}
