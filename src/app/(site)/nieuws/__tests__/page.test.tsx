import { isValidElement } from 'react';

import {
  getNewsCategoriesWithPosts,
  getNewsCategoryBySlug,
  getNewsPage,
} from '@/lib/news/queries';

import Nieuws, { generateMetadata } from '../page';

class NotFoundError extends Error {}
class RedirectError extends Error {
  constructor(public href: string) {
    super(`redirect:${href}`);
  }
}

jest.mock('next/navigation', () => ({
  notFound: () => {
    throw new NotFoundError('notFound');
  },
  permanentRedirect: (href: string) => {
    throw new RedirectError(href);
  },
}));
jest.mock('next/server', () => ({
  connection: jest.fn(async () => undefined),
}));
jest.mock('@/lib/news/queries', () => ({
  getNewsCategoriesWithPosts: jest.fn(),
  getNewsCategoryBySlug: jest.fn(),
  getNewsPage: jest.fn(),
}));
jest.mock('../NieuwsContent', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('@/components/seo/WebPageJsonLdLayout', () => ({
  WebPageJsonLdLayout: ({ children }: { children: unknown }) => children,
}));

const mockCategories = getNewsCategoriesWithPosts as jest.Mock;
const mockCategoryBySlug = getNewsCategoryBySlug as jest.Mock;
const mockNewsPage = getNewsPage as jest.Mock;

const sp = (params: Record<string, string | string[] | undefined>) => ({
  searchParams: Promise.resolve(params),
});

beforeEach(() => {
  jest.clearAllMocks();
  mockCategories.mockResolvedValue([{ name: 'A', slug: 'a' }]);
  mockCategoryBySlug.mockResolvedValue({ name: 'A', slug: 'a' });
  mockNewsPage.mockResolvedValue({
    items: [{ slug: 'x' }],
    totalPages: 3,
    totalDocs: 25,
    page: 1,
  });
});

describe('Nieuws page', () => {
  it.each([
    ['invalid pagina', { pagina: 'abc' }],
    ['repeated pagina', { pagina: ['2', '3'] }],
    ['empty categorie', { categorie: '' }],
  ])('calls notFound for %s', async (_label, params) => {
    await expect(Nieuws(sp(params))).rejects.toBeInstanceOf(NotFoundError);
    expect(mockNewsPage).not.toHaveBeenCalled();
  });

  it('permanently redirects pagina=1', async () => {
    await expect(Nieuws(sp({ pagina: '1' }))).rejects.toMatchObject({
      href: '/nieuws',
    });
    await expect(
      Nieuws(sp({ pagina: '1', categorie: 'a' })),
    ).rejects.toMatchObject({ href: '/nieuws?categorie=a' });
  });

  it('calls notFound for an unknown category', async () => {
    mockCategoryBySlug.mockResolvedValue(null);
    await expect(Nieuws(sp({ categorie: 'nope' }))).rejects.toBeInstanceOf(
      NotFoundError,
    );
    expect(mockCategoryBySlug).toHaveBeenCalledWith('nope');
    expect(mockNewsPage).not.toHaveBeenCalled();
  });

  it('calls notFound for a page beyond the last', async () => {
    mockNewsPage.mockResolvedValue({
      items: [],
      totalPages: 3,
      totalDocs: 25,
      page: 9,
    });
    await expect(Nieuws(sp({ pagina: '9' }))).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it('renders page 1 even when there are no posts', async () => {
    mockNewsPage.mockResolvedValue({
      items: [],
      totalPages: 1,
      totalDocs: 0,
      page: 1,
    });
    const element = await Nieuws(sp({}));
    expect(isValidElement(element)).toBe(true);
  });

  it('passes the data to the content for a valid view', async () => {
    const element = (await Nieuws(sp({ categorie: 'a', pagina: '2' }))) as {
      props: { children: { props: Record<string, unknown> } };
    };
    expect(mockNewsPage).toHaveBeenCalledWith({ page: 2, categorySlug: 'a' });
    expect(element.props.children.props).toMatchObject({
      activeSlug: 'a',
      currentPage: 2,
      totalPages: 3,
      posts: [{ slug: 'x' }],
      categories: [{ name: 'A', slug: 'a' }],
    });
  });

  it('queries without category as null', async () => {
    await Nieuws(sp({}));
    expect(mockNewsPage).toHaveBeenCalledWith({ page: 1, categorySlug: null });
    expect(mockCategoryBySlug).not.toHaveBeenCalled();
  });
});

describe('Nieuws generateMetadata', () => {
  it('is indexable for plain /nieuws', async () => {
    const meta = await generateMetadata(sp({}));
    expect(meta.robots).toEqual({ index: true, follow: true });
    expect(meta.alternates?.canonical).toBe('/nieuws');
  });

  it.each([
    ['invalid params', { pagina: 'abc' }],
    ['pagina=1 redirect', { pagina: '1' }],
  ])('keeps base metadata for %s', async (_label, params) => {
    const meta = await generateMetadata(sp(params));
    expect(meta.robots).toEqual({ index: true, follow: true });
  });

  it('is noindex,follow with canonical /nieuws for a category', async () => {
    const meta = await generateMetadata(sp({ categorie: 'a' }));
    expect(meta.robots).toEqual({ index: false, follow: true });
    expect(meta.alternates?.canonical).toBe('/nieuws');
    expect(meta.openGraph?.url).toBe('https://tisrm.nl/nieuws');
  });

  it('is noindex,follow with a self canonical for page 2+', async () => {
    const meta = await generateMetadata(sp({ pagina: '2' }));
    expect(meta.robots).toEqual({ index: false, follow: true });
    expect(meta.alternates?.canonical).toBe('/nieuws?pagina=2');
    expect(meta.openGraph?.url).toBe('https://tisrm.nl/nieuws?pagina=2');
  });

  it('uses /nieuws as canonical for a category on page 2', async () => {
    const meta = await generateMetadata(sp({ categorie: 'a', pagina: '2' }));
    expect(meta.alternates?.canonical).toBe('/nieuws');
    expect(meta.robots).toEqual({ index: false, follow: true });
  });
});
