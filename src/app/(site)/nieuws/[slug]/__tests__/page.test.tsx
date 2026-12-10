import { isValidElement } from 'react';

import { getNewsArticle } from '@/lib/news/queries';

import NieuwsArtikel, {
  dynamicParams,
  generateMetadata,
  generateStaticParams,
} from '../page';

class NotFoundError extends Error {}

jest.mock('next/navigation', () => ({
  notFound: () => {
    throw new NotFoundError('notFound');
  },
}));
jest.mock('@/lib/news/queries', () => ({ getNewsArticle: jest.fn() }));
jest.mock('../NieuwsArtikelContent', () => ({
  __esModule: true,
  default: () => null,
}));

const mockArticle = getNewsArticle as jest.Mock;
const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

const post = {
  slug: 'nieuwe-regels',
  title: 'Nieuwe regels',
  summary: 'Samenvatting',
  publishedAt: '2026-12-01T10:00:00Z',
  updatedAt: '2026-12-02T10:00:00Z',
  category: { name: 'Verzekeringen', slug: 'verzekeringen' },
  attachments: [],
  body: { root: { type: 'root', children: [] } },
};

const photo = {
  url: '/media/foto.jpg',
  alt: 'Kantoor',
  width: 800,
  height: 600,
};

beforeEach(() => jest.clearAllMocks());

describe('news article route config', () => {
  it('prebuilds nothing and allows dynamic params', () => {
    expect(generateStaticParams()).toEqual([]);
    expect(dynamicParams).toBe(true);
  });
});

describe('NieuwsArtikel generateMetadata', () => {
  it('returns empty metadata for an unknown slug', async () => {
    mockArticle.mockResolvedValue(null);
    expect(await generateMetadata(params('nope'))).toEqual({});
    expect(mockArticle).toHaveBeenCalledWith('nope');
  });

  it('falls back to title and summary', async () => {
    mockArticle.mockResolvedValue(post);
    const meta = await generateMetadata(params(post.slug));
    expect(meta.title).toEqual({ absolute: 'Nieuwe regels' });
    expect(meta.description).toBe('Samenvatting');
    expect(meta.alternates?.canonical).toBe('/nieuws/nieuwe-regels');
    expect(meta.openGraph?.url).toBe('https://tisrm.nl/nieuws/nieuwe-regels');
  });

  it('prefers metaTitle and metaDescription', async () => {
    mockArticle.mockResolvedValue({
      ...post,
      metaTitle: 'SEO titel',
      metaDescription: 'SEO omschrijving',
    });
    const meta = await generateMetadata(params(post.slug));
    expect(meta.title).toEqual({ absolute: 'SEO titel' });
    expect(meta.description).toBe('SEO omschrijving');
  });

  it('falls back when meta fields are empty strings', async () => {
    mockArticle.mockResolvedValue({
      ...post,
      metaTitle: '',
      metaDescription: '',
    });
    const meta = await generateMetadata(params(post.slug));
    expect(meta.title).toEqual({ absolute: 'Nieuwe regels' });
    expect(meta.description).toBe('Samenvatting');
  });

  it('uses the lead photo as og and twitter image', async () => {
    mockArticle.mockResolvedValue({ ...post, leadPhoto: photo });
    const meta = await generateMetadata(params(post.slug));
    expect(meta.openGraph?.images).toEqual([photo]);
    expect(meta.twitter?.images).toEqual([photo.url]);
  });

  it('marks the page as an article with published and modified times', async () => {
    mockArticle.mockResolvedValue(post);
    const meta = await generateMetadata(params(post.slug));
    expect(meta.openGraph).toMatchObject({
      type: 'article',
      publishedTime: '2026-12-01T10:00:00Z',
      modifiedTime: '2026-12-02T10:00:00Z',
      url: 'https://tisrm.nl/nieuws/nieuwe-regels',
      locale: 'nl_NL',
    });
  });

  it('keeps the article type when a lead photo is set', async () => {
    mockArticle.mockResolvedValue({ ...post, leadPhoto: photo });
    const meta = await generateMetadata(params(post.slug));
    expect(meta.openGraph).toMatchObject({
      type: 'article',
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
    });
  });

  it('keeps the default image without a lead photo', async () => {
    mockArticle.mockResolvedValue(post);
    const meta = await generateMetadata(params(post.slug));
    expect(meta.openGraph?.images).toEqual([
      expect.objectContaining({ url: '/1.webp' }),
    ]);
  });
});

describe('NieuwsArtikel page', () => {
  it('calls notFound for an unknown slug', async () => {
    mockArticle.mockResolvedValue(null);
    await expect(NieuwsArtikel(params('nope'))).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it('renders JSON-LD and the content for a known slug', async () => {
    mockArticle.mockResolvedValue({ ...post, leadPhoto: photo });
    const element = (await NieuwsArtikel(params(post.slug))) as {
      props: { children: Array<{ props: Record<string, unknown> }> };
    };
    expect(isValidElement(element)).toBe(true);
    const children = element.props.children;
    expect(children).toHaveLength(4);
    expect(children[3]!.props).toMatchObject({ post: { slug: post.slug } });
    expect(JSON.stringify(children[1]!.props['data'])).toContain(photo.url);
  });
});
