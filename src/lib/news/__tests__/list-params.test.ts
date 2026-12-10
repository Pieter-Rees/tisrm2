import {
  getNewsListCanonicalPath,
  parseNewsListParams,
} from '@/lib/news/list-params';

describe('parseNewsListParams', () => {
  it('defaults to page 1 without params', () => {
    expect(parseNewsListParams({})).toEqual({
      kind: 'ok',
      page: 1,
      categorySlug: undefined,
    });
  });

  it('accepts a category without pagina', () => {
    expect(parseNewsListParams({ categorie: 'verzekeringen' })).toEqual({
      kind: 'ok',
      page: 1,
      categorySlug: 'verzekeringen',
    });
  });

  it('accepts page 2+ with and without category', () => {
    expect(parseNewsListParams({ pagina: '2' })).toEqual({
      kind: 'ok',
      page: 2,
      categorySlug: undefined,
    });
    expect(parseNewsListParams({ pagina: '12', categorie: 'x' })).toEqual({
      kind: 'ok',
      page: 12,
      categorySlug: 'x',
    });
  });

  it('redirects pagina=1 to /nieuws', () => {
    expect(parseNewsListParams({ pagina: '1' })).toEqual({
      kind: 'redirect',
      href: '/nieuws',
    });
  });

  it('keeps the category in the pagina=1 redirect, encoded', () => {
    expect(parseNewsListParams({ pagina: '1', categorie: 'a b&c' })).toEqual({
      kind: 'redirect',
      href: '/nieuws?categorie=a+b%26c',
    });
  });

  it.each(['abc', '0', '1.5', '01', '-1', '+2', '', ' 2', '2 ', '1e3'])(
    'returns notFound for pagina=%p',
    pagina => {
      expect(parseNewsListParams({ pagina })).toEqual({ kind: 'notFound' });
    },
  );

  it('returns notFound for unsafe huge page numbers', () => {
    expect(parseNewsListParams({ pagina: '9'.repeat(30) })).toEqual({
      kind: 'notFound',
    });
  });

  it('returns notFound for repeated params', () => {
    expect(parseNewsListParams({ pagina: ['2', '3'] })).toEqual({
      kind: 'notFound',
    });
    expect(parseNewsListParams({ categorie: ['a', 'b'] })).toEqual({
      kind: 'notFound',
    });
  });

  it.each(['', '   '])('returns notFound for empty categorie %p', categorie => {
    expect(parseNewsListParams({ categorie })).toEqual({ kind: 'notFound' });
  });
});

describe('getNewsListCanonicalPath', () => {
  it('points page 1 at /nieuws', () => {
    expect(getNewsListCanonicalPath({ page: 1, categorySlug: undefined })).toBe(
      '/nieuws',
    );
  });

  it('points category views at /nieuws, whatever the page', () => {
    expect(getNewsListCanonicalPath({ page: 1, categorySlug: 'a' })).toBe(
      '/nieuws',
    );
    expect(getNewsListCanonicalPath({ page: 3, categorySlug: 'a' })).toBe(
      '/nieuws',
    );
  });

  it('points an unfiltered page 2+ at itself', () => {
    expect(getNewsListCanonicalPath({ page: 2, categorySlug: undefined })).toBe(
      '/nieuws?pagina=2',
    );
  });
});
