import { getArticleSchema, getNewsArticleSchema } from '@/lib/seo/organizationSchema';

describe('getNewsArticleSchema', () => {
  const input = {
    headline: 'Nieuwe regels',
    description: 'Samenvatting',
    path: '/nieuws/nieuwe-regels',
    datePublished: '2026-01-02T10:00:00.000Z',
    dateModified: '2026-02-03T10:00:00.000Z',
    image: '/media/dak.jpg',
  };

  it('is a NewsArticle with dates and an absolute image', () => {
    const schema = getNewsArticleSchema(input);
    expect(schema['@type']).toBe('NewsArticle');
    expect(schema.url).toBe('https://tisrm.nl/nieuws/nieuwe-regels');
    expect(schema.datePublished).toBe(input.datePublished);
    expect(schema.dateModified).toBe(input.dateModified);
    expect(schema.image).toEqual(['https://tisrm.nl/media/dak.jpg']);
    expect(schema.inLanguage).toBe('nl-NL');
  });

  it('keeps absolute image URLs and falls back dateModified to datePublished', () => {
    const rest = { ...input, dateModified: undefined };
    const schema = getNewsArticleSchema({ ...rest, image: 'https://cdn.example.com/a.jpg' });
    expect(schema.image).toEqual(['https://cdn.example.com/a.jpg']);
    expect(schema.dateModified).toBe(input.datePublished);
  });

  it('omits image when absent', () => {
    expect(getNewsArticleSchema({ ...input, image: undefined })).not.toHaveProperty('image');
  });
});

describe('getArticleSchema (kennisbank)', () => {
  it('is unchanged for plain articles', () => {
    expect(
      getArticleSchema({
        headline: 'AVB uitgelegd',
        description: 'Uitleg',
        path: '/kennisbank/avb',
      }),
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Article',
      '@id': 'https://tisrm.nl/kennisbank/avb/#article',
      headline: 'AVB uitgelegd',
      description: 'Uitleg',
      url: 'https://tisrm.nl/kennisbank/avb',
      inLanguage: 'nl-NL',
      author: { '@id': 'https://tisrm.nl/#organization' },
      publisher: { '@id': 'https://tisrm.nl/#organization' },
    });
  });
});
