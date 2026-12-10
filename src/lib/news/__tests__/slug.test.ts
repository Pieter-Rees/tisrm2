import { findUniqueSlug, MAX_SLUG_LENGTH, slugify } from '@/lib/news/slug';

describe('slugify', () => {
  it('turns a title into a slug (apostrophe is a separator, per spec)', () => {
    expect(slugify("Nieuwe AVB-regels für ZZP'ers 2027!")).toBe(
      'nieuwe-avb-regels-fur-zzpers-2027',
    );
  });

  it('strips accents', () => {
    expect(slugify('Één café in Zoë’s straat')).toBe('een-cafe-in-zoes-straat');
  });

  it('collapses runs of symbols and spaces into one hyphen', () => {
    expect(slugify('a --- b   &&  c')).toBe('a-b-c');
  });

  it('trims leading and trailing hyphens', () => {
    expect(slugify('  --Hallo wereld--  ')).toBe('hallo-wereld');
  });

  it('returns an empty string for empty or symbol-only input', () => {
    expect(slugify('')).toBe('');
    expect(slugify('!!! ??? ***')).toBe('');
  });

  it('cuts a long title at a hyphen within 80 characters', () => {
    const title = Array.from({ length: 30 }, (_, i) => `woord${i}`).join(' ');
    const slug = slugify(title);
    expect(slug.length).toBeLessThanOrEqual(MAX_SLUG_LENGTH);
    expect(slug.endsWith('-')).toBe(false);
    expect(title.replace(/ /g, '-').startsWith(slug)).toBe(true);
    // The cut is at a word boundary: the next char in the full slug is a hyphen.
    expect(title.replace(/ /g, '-')[slug.length]).toBe('-');
  });

  it('hard cuts one long word without hyphens', () => {
    expect(slugify('a'.repeat(200))).toBe('a'.repeat(80));
  });

  it('keeps a slug of exactly 80 characters', () => {
    expect(slugify('a'.repeat(80))).toBe('a'.repeat(80));
  });
});

describe('findUniqueSlug', () => {
  it('returns the base when free', async () => {
    expect(await findUniqueSlug('nieuws', () => false)).toBe('nieuws');
  });

  it('adds -2 then -3', async () => {
    const taken = new Set(['nieuws', 'nieuws-2']);
    expect(await findUniqueSlug('nieuws', c => taken.has(c))).toBe('nieuws-3');
  });

  it('supports async checks', async () => {
    expect(await findUniqueSlug('x', async c => c === 'x')).toBe('x-2');
  });

  it('shortens the base so the result stays within the limit', async () => {
    const base = 'a'.repeat(80);
    const result = await findUniqueSlug(base, c => c === base);
    expect(result.length).toBeLessThanOrEqual(80);
    expect(result.endsWith('-2')).toBe(true);
  });
});
