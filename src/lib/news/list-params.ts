import { NAVIGATION_ROUTES } from '@/constants/app';

type RawSearchParams = Record<string, string | string[] | undefined>;

export type NewsListParams =
  | { kind: 'ok'; page: number; categorySlug: string | undefined }
  | { kind: 'redirect'; href: string }
  | { kind: 'notFound' };

/** A positive integer without sign, leading zeros or decimals. */
const PAGE_PATTERN = /^[1-9]\d*$/;

/**
 * Reads `?categorie=` and `?pagina=` for the news overview.
 * - `pagina` absent → page 1; `pagina=1` → redirect to the URL without it.
 * - `pagina` not a positive integer, or either param repeated → not found.
 * - `categorie` present but empty → not found (an unknown category is a 404).
 * Whether the category exists and the page is in range is up to the caller.
 */
export function parseNewsListParams(searchParams: RawSearchParams): NewsListParams {
  const { categorie, pagina } = searchParams;

  if (Array.isArray(categorie) || Array.isArray(pagina)) return { kind: 'notFound' };
  if (categorie !== undefined && categorie.trim() === '') return { kind: 'notFound' };

  if (pagina === undefined) {
    return { kind: 'ok', page: 1, categorySlug: categorie };
  }

  if (!PAGE_PATTERN.test(pagina)) return { kind: 'notFound' };

  const page = Number(pagina);
  if (!Number.isSafeInteger(page)) return { kind: 'notFound' };

  if (page === 1) {
    return {
      kind: 'redirect',
      href: categorie ?
          `${NAVIGATION_ROUTES.news}?${new URLSearchParams({ categorie }).toString()}`
        : NAVIGATION_ROUTES.news,
    };
  }

  return { kind: 'ok', page, categorySlug: categorie };
}

/**
 * Canonical path for an overview view: category views point at /nieuws,
 * an unfiltered page 2+ points at itself.
 */
export function getNewsListCanonicalPath({
  page,
  categorySlug,
}: {
  page: number;
  categorySlug: string | undefined;
}): string {
  if (categorySlug || page <= 1) return NAVIGATION_ROUTES.news;
  return `${NAVIGATION_ROUTES.news}?pagina=${page}`;
}
