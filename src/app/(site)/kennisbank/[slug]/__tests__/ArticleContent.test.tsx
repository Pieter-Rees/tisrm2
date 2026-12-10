import { render, screen } from '@/__mocks__/test-utils';
import React from 'react';

import { getKnowledgeArticle } from '@/data/kennisbank';

import ArticleContent from '../ArticleContent';

jest.mock('@/components/layout', () => ({
  UnifiedLayout: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

jest.mock('@/components/breadcrumb', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ alt, src }: { alt: string; src: string }) => (
    <img alt={alt} src={src} />
  ),
}));

jest.mock('@/components/content', () => {
  const actual = jest.requireActual('@/components/content');
  return {
    ...actual,
    ContentBlocks: () => <div>Article body</div>,
    ContentLink: () => null,
    PageCta: () => null,
  };
});

describe('ArticleContent', () => {
  it('shows the photo placeholder for flagged articles', () => {
    const article = getKnowledgeArticle(
      'wagenparkverzekering-of-losse-polissen',
    );
    expect(article?.photoPlaceholder).toBe(true);

    render(<ArticleContent article={article!} />);

    expect(screen.getByText('Fotokeuze nog te bepalen')).toBeInTheDocument();
  });

  it('omits the photo placeholder when the article is not flagged', () => {
    const article = getKnowledgeArticle('tx-keurmerk-verzekeringen');
    expect(article?.photoPlaceholder).toBeUndefined();

    render(<ArticleContent article={article!} />);

    expect(
      screen.queryByText('Fotokeuze nog te bepalen'),
    ).not.toBeInTheDocument();
  });

  it('renders a lead photo when the article has one', () => {
    const article = getKnowledgeArticle('tx-keurmerk-verzekeringen');
    expect(article?.photo).toBeDefined();

    render(<ArticleContent article={article!} />);

    expect(
      screen.getByAltText('TX Keurmerk-sticker op de voorruit van een taxi'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Fotokeuze nog te bepalen'),
    ).not.toBeInTheDocument();
  });
});
