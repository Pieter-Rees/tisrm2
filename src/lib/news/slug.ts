/** Longest slug we store; longer titles are cut at a hyphen. */
export const MAX_SLUG_LENGTH = 80;

/**
 * Turns a title into a URL slug: lowercase, accents stripped, apostrophes
 * dropped (zzp'ers → zzpers), every run of characters outside a-z and 0-9
 * becomes one hyphen, no leading or trailing
 * hyphens, at most 80 characters cut at a hyphen.
 */
export function slugify(input: string, maxLength = MAX_SLUG_LENGTH): string {
  const slug = input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['\u2019]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return truncateAtHyphen(slug, maxLength);
}

function truncateAtHyphen(slug: string, maxLength: number): string {
  if (slug.length <= maxLength) {
    return slug;
  }

  const cut = slug.slice(0, maxLength + 1);
  const lastHyphen = cut.lastIndexOf('-');
  // One long word without hyphens: a hard cut is the only option.
  const truncated = lastHyphen > 0 ? cut.slice(0, lastHyphen) : cut.slice(0, maxLength);

  return truncated.replace(/-+$/g, '');
}

/**
 * Adds `-2`, `-3`, … to `base` until `isTaken` says the slug is free. The
 * result never exceeds the maximum length: the base is shortened to make room.
 */
export async function findUniqueSlug(
  base: string,
  isTaken: (candidate: string) => boolean | Promise<boolean>,
  maxLength = MAX_SLUG_LENGTH,
): Promise<string> {
  if (!(await isTaken(base))) {
    return base;
  }

  for (let counter = 2; counter < 10_000; counter += 1) {
    const suffix = `-${counter}`;
    const room = maxLength - suffix.length;
    const stem = base.length > room ? truncateAtHyphen(base, room) : base;
    const candidate = `${stem}${suffix}`;

    if (!(await isTaken(candidate))) {
      return candidate;
    }
  }

  throw new Error(`Geen vrije slug gevonden voor "${base}".`);
}
