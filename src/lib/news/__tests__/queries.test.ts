/* eslint-disable @typescript-eslint/no-explicit-any */
const find = jest.fn();

jest.mock('@payload-config', () => ({ __esModule: true, default: {} }));
jest.mock('payload', () => ({ getPayload: jest.fn(async () => ({ find })) }));
// Pass-through cache: every call reaches `find`, so calls count cache entries.
jest.mock('next/cache', () => ({
  unstable_cache: (fn: (...args: any[]) => any) => fn,
}));
jest.mock('@/payload/hooks/revalidate', () => ({
  NEWS_TAG: 'nieuws',
  CATEGORIES_TAG: 'categorieen',
  newsPostTag: (slug: string) => `nieuws:${slug}`,
}));

import { getNewsArticle, getNewsPage, isPossibleSlug } from '../queries';

const pageResult = (totalDocs: number, totalPages: number) => ({
  docs: [],
  totalDocs,
  totalPages,
});

beforeEach(() => find.mockReset());

describe('isPossibleSlug', () => {
  it.each(['nieuws', 'nieuwe-regels-2026', 'a1-b2'])('accepts %s', slug => {
    expect(isPossibleSlug(slug)).toBe(true);
  });

  it.each(['', 'Nieuws', '-nieuws', 'nieuws-', 'a--b', 'a_b', 'a/b', 'x'.repeat(81)])(
    'rejects %p',
    slug => {
      expect(isPossibleSlug(slug)).toBe(false);
    },
  );
});

describe('getNewsArticle', () => {
  it('returns null for an impossible slug without querying', async () => {
    await expect(getNewsArticle('../../etc')).resolves.toBeNull();
    await expect(getNewsArticle('a'.repeat(81))).resolves.toBeNull();
    expect(find).not.toHaveBeenCalled();
  });

  it('queries a well-formed slug', async () => {
    find.mockResolvedValueOnce({ docs: [] });
    await expect(getNewsArticle('bestaat-niet')).resolves.toBeNull();
    expect(find).toHaveBeenCalledTimes(1);
  });
});

describe('getNewsPage', () => {
  it('returns page 1 with a single query', async () => {
    find.mockResolvedValueOnce(pageResult(5, 1));
    const result = await getNewsPage({ page: 1 });
    expect(result).toMatchObject({ page: 1, totalPages: 1, totalDocs: 5 });
    expect(find).toHaveBeenCalledTimes(1);
  });

  it('does not query a page beyond the last one', async () => {
    find.mockResolvedValueOnce(pageResult(30, 3));
    const result = await getNewsPage({ page: 999 });
    expect(result).toEqual({ items: [], totalPages: 3, totalDocs: 30, page: 999 });
    expect(find).toHaveBeenCalledTimes(1);
    expect(find.mock.calls[0][0]).toMatchObject({ page: 1 });
  });

  it('queries an existing later page', async () => {
    find.mockResolvedValueOnce(pageResult(30, 3)).mockResolvedValueOnce(pageResult(30, 3));
    const result = await getNewsPage({ page: 2 });
    expect(result.page).toBe(2);
    expect(find).toHaveBeenCalledTimes(2);
    expect(find.mock.calls[1][0]).toMatchObject({ page: 2 });
  });

  it('returns an empty page for a category without live posts', async () => {
    // Categories with posts: posts query, then categories query.
    find
      .mockResolvedValueOnce({ docs: [{ category: 1 }] })
      .mockResolvedValueOnce({ docs: [{ name: 'Algemeen', slug: 'algemeen' }] });
    const result = await getNewsPage({ page: 1, categorySlug: 'bestaat-niet' });
    expect(result).toEqual({ items: [], totalPages: 1, totalDocs: 0, page: 1 });
    expect(find).toHaveBeenCalledTimes(2);
  });

  it('treats an invalid page number as page 1', async () => {
    find.mockResolvedValueOnce(pageResult(0, 1));
    const result = await getNewsPage({ page: -3 });
    expect(result.page).toBe(1);
  });
});
