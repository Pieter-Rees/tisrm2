import {
  toArticleView,
  toAttachmentView,
  toCardView,
  toCategoryView,
  toImageView,
  toSitePath,
} from '@/lib/news/mappers';

/* eslint-disable @typescript-eslint/no-explicit-any */
const category = { id: 1, name: 'Verzekeringen', slug: 'verzekeringen' };
const photo = {
  id: 2,
  alt: 'Een dak',
  url: 'https://cms.example.com/media/dak.jpg?v=3',
  width: 800,
  height: 600,
};
const basePost = {
  id: 10,
  slug: 'mijn-bericht',
  title: 'Mijn bericht',
  summary: 'Samenvatting',
  publishedAt: '2026-01-02T10:00:00.000Z',
  updatedAt: '2026-02-03T10:00:00.000Z',
  category,
  leadPhoto: photo,
  body: { root: { children: [] } },
  attachments: [],
} as any;

describe('toSitePath', () => {
  it('keeps path and query only', () => {
    expect(toSitePath('https://cms.example.com/media/a.jpg?v=1')).toBe(
      '/media/a.jpg?v=1',
    );
    expect(toSitePath('/media/a.jpg')).toBe('/media/a.jpg');
  });
  it('returns null for empty values', () => {
    expect(toSitePath(null)).toBeNull();
    expect(toSitePath(undefined)).toBeNull();
    expect(toSitePath('')).toBeNull();
  });
});

describe('toCategoryView', () => {
  it('maps a populated category', () => {
    expect(toCategoryView(category as any)).toEqual({
      name: 'Verzekeringen',
      slug: 'verzekeringen',
    });
  });
  it('returns null for ids and missing values', () => {
    expect(toCategoryView(5)).toBeNull();
    expect(toCategoryView(null)).toBeNull();
  });
});

describe('toImageView', () => {
  it('maps a populated image to a site-relative url', () => {
    expect(toImageView(photo as any)).toEqual({
      url: '/media/dak.jpg?v=3',
      alt: 'Een dak',
      width: 800,
      height: 600,
    });
  });
  it('is undefined when missing, unpopulated or without dimensions', () => {
    expect(toImageView(undefined)).toBeUndefined();
    expect(toImageView(null)).toBeUndefined();
    expect(toImageView(3)).toBeUndefined();
    expect(toImageView({ ...photo, width: null } as any)).toBeUndefined();
    expect(toImageView({ ...photo, url: null } as any)).toBeUndefined();
  });
});

describe('toAttachmentView', () => {
  const file = {
    id: 4,
    title: 'Brochure',
    url: 'https://cms.example.com/bijlagen/b.pdf',
    filesize: 2048,
    mimeType: 'application/pdf',
  };
  it('maps size and mime type', () => {
    expect(toAttachmentView(file as any)).toEqual({
      title: 'Brochure',
      url: '/bijlagen/b.pdf',
      filesize: 2048,
      mimeType: 'application/pdf',
    });
  });
  it('falls back to 0 bytes and application/pdf', () => {
    expect(
      toAttachmentView({ ...file, filesize: null, mimeType: null } as any),
    ).toMatchObject({
      filesize: 0,
      mimeType: 'application/pdf',
    });
  });
  it('returns null for ids and files without url', () => {
    expect(toAttachmentView(1)).toBeNull();
    expect(toAttachmentView({ ...file, url: null } as any)).toBeNull();
  });
});

describe('toCardView', () => {
  it('maps a complete post', () => {
    expect(toCardView(basePost)).toEqual({
      slug: 'mijn-bericht',
      title: 'Mijn bericht',
      summary: 'Samenvatting',
      publishedAt: '2026-01-02T10:00:00.000Z',
      category: { name: 'Verzekeringen', slug: 'verzekeringen' },
      leadPhoto: expect.objectContaining({ url: '/media/dak.jpg?v=3' }),
    });
  });
  it('leaves leadPhoto undefined when missing', () => {
    expect(
      toCardView({ ...basePost, leadPhoto: null })?.leadPhoto,
    ).toBeUndefined();
  });
  it('is null without category or publishedAt', () => {
    expect(toCardView({ ...basePost, category: 1 })).toBeNull();
    expect(toCardView({ ...basePost, publishedAt: null })).toBeNull();
  });
});

describe('toArticleView', () => {
  it('adds body, attachments, meta and updatedAt', () => {
    const view = toArticleView({
      ...basePost,
      metaTitle: '  Meta titel  ',
      metaDescription: '   ',
      attachments: [
        {
          id: 4,
          title: 'A',
          url: '/b/a.pdf',
          filesize: 1,
          mimeType: 'application/pdf',
        },
        7,
      ],
    });
    expect(view?.body).toBe(basePost.body);
    expect(view?.attachments).toHaveLength(1);
    expect(view?.metaTitle).toBe('Meta titel');
    expect(view?.metaDescription).toBeUndefined();
    expect(view?.updatedAt).toBe('2026-02-03T10:00:00.000Z');
  });
  it('handles missing attachments', () => {
    expect(
      toArticleView({ ...basePost, attachments: null })?.attachments,
    ).toEqual([]);
  });
  it('is null when the card is incomplete', () => {
    expect(toArticleView({ ...basePost, category: null })).toBeNull();
  });
});
