import sitemap from '../sitemap';

jest.mock('next/server', () => ({ connection: jest.fn(async () => undefined) }));
jest.mock('@/lib/news/queries', () => ({
  getAllNewsSlugsForSitemap: jest.fn(),
}));

import { getAllNewsSlugsForSitemap } from '@/lib/news/queries';

const mocked = getAllNewsSlugsForSitemap as jest.Mock;

describe('sitemap', () => {
  afterEach(() => jest.restoreAllMocks());

  it('includes /nieuws and every live post with its updatedAt', async () => {
    mocked.mockResolvedValue([
      { slug: 'eerste', updatedAt: '2026-01-01T00:00:00.000Z' },
      { slug: 'tweede', updatedAt: '2026-03-01T00:00:00.000Z' },
    ]);
    const entries = await sitemap();
    const byUrl = new Map(entries.map(e => [e.url, e]));

    expect(byUrl.has('https://tisrm.nl')).toBe(true);
    expect(byUrl.get('https://tisrm.nl/nieuws/eerste')?.lastModified).toEqual(
      new Date('2026-01-01T00:00:00.000Z'),
    );
    expect(byUrl.has('https://tisrm.nl/nieuws/tweede')).toBe(true);
    // The overview is as fresh as the newest post.
    expect(byUrl.get('https://tisrm.nl/nieuws')?.lastModified).toEqual(
      new Date('2026-03-01T00:00:00.000Z'),
    );
  });

  it('still lists /nieuws when there are no posts', async () => {
    mocked.mockResolvedValue([]);
    const entries = await sitemap();
    expect(entries.some(e => e.url === 'https://tisrm.nl/nieuws')).toBe(true);
  });

  it('degrades to no posts when the query fails', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    mocked.mockRejectedValue(new Error('db down'));
    const entries = await sitemap();
    expect(entries.some(e => e.url === 'https://tisrm.nl/nieuws')).toBe(true);
    expect(entries.length).toBeGreaterThan(10);
  });
});
