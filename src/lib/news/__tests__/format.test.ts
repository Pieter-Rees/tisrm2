import {
  buildNewsListHref,
  formatFileSize,
  formatNewsDate,
} from '@/lib/news/format';

describe('formatNewsDate', () => {
  it('uses the Amsterdam day when UTC is still the previous day', () => {
    expect(formatNewsDate('2026-12-09T23:30:00Z')).toBe('10 december 2026');
  });

  it('handles summer time (UTC+2)', () => {
    expect(formatNewsDate('2026-07-14T22:30:00Z')).toBe('15 juli 2026');
  });

  it('keeps midday dates on the same day', () => {
    expect(formatNewsDate('2026-03-05T12:00:00Z')).toBe('5 maart 2026');
  });
});

describe('formatFileSize', () => {
  it('shows small sizes in KB', () => {
    expect(formatFileSize(500)).toBe('0,5 KB');
  });

  it('shows KB with a decimal comma', () => {
    expect(formatFileSize(1536)).toBe('1,5 KB');
  });

  it('shows whole KB values without decimals', () => {
    expect(formatFileSize(2048)).toBe('2 KB');
  });

  it('switches to MB at exactly 1 MB', () => {
    expect(formatFileSize(1024 * 1024)).toBe('1 MB');
  });

  it('shows MB instead of "1.024 KB" when KB rounds up to 1024', () => {
    const result = formatFileSize(1024 * 1024 - 1);
    expect(result).toBe('1 MB');
    expect(result).not.toContain('KB');
  });

  it('uses a comma for MB decimals', () => {
    expect(formatFileSize(1.2 * 1024 * 1024)).toBe('1,2 MB');
  });
});

describe('buildNewsListHref', () => {
  it('links to the overview without arguments', () => {
    expect(buildNewsListHref()).toBe('/nieuws#berichten');
  });

  it('adds only the category', () => {
    expect(buildNewsListHref({ categorie: 'verzekeringen' })).toBe(
      '/nieuws?categorie=verzekeringen#berichten',
    );
  });

  it('omits pagina for page 1', () => {
    expect(buildNewsListHref({ pagina: 1 })).toBe('/nieuws#berichten');
  });

  it('includes pagina from page 2', () => {
    expect(buildNewsListHref({ pagina: 2 })).toBe('/nieuws?pagina=2#berichten');
  });

  it('combines categorie and pagina', () => {
    expect(buildNewsListHref({ categorie: 'tips', pagina: 3 })).toBe(
      '/nieuws?categorie=tips&pagina=3#berichten',
    );
  });

  it('always ends with #berichten', () => {
    [
      undefined,
      { categorie: 'a' },
      { pagina: 5 },
      { categorie: 'a', pagina: 5 },
    ].forEach(args => {
      expect(buildNewsListHref(args)).toMatch(/#berichten$/);
    });
  });
});
