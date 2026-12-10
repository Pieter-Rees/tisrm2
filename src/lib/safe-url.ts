/**
 * The one link allowlist for CMS content. The rich-text renderer and the
 * editor's link validator both use it, so what an editor may save is exactly
 * what the site will render as a link.
 *
 * Allowed: https:, http:, mailto:, tel:, site-relative paths that start with a
 * single "/", and in-page anchors ("#…"). Everything else is refused,
 * including javascript:, data:, vbscript:, "//host", "/\host", empty values
 * and any value that contains whitespace or control/format characters.
 */

const ALLOWED_PROTOCOLS = new Set(['https:', 'http:', 'mailto:', 'tel:']);

/** Whitespace, control (Cc) and invisible format (Cf) characters. */
const UNSAFE_CHARACTERS = /[\s\p{Cc}\p{Cf}]/u;

export function isSafeHref(url: unknown): url is string {
  if (typeof url !== 'string' || url.length === 0) return false;
  if (UNSAFE_CHARACTERS.test(url)) return false;

  if (url.startsWith('#')) return url.length > 1;

  if (url.startsWith('/')) {
    // "//host" and "/\host" leave the site.
    return !url.startsWith('//') && !url.startsWith('/\\');
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }

  if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) return false;
  if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
    return parsed.hostname.length > 0;
  }
  return parsed.pathname.length > 0;
}

/** The URL itself when it passes {@link isSafeHref}, otherwise null. */
export function getSafeHref(url: unknown): string | null {
  return isSafeHref(url) ? url : null;
}
