import { render, screen } from '@/__mocks__/test-utils';
import type { ReactNode } from 'react';

import type { NewsArticleView } from '@/lib/news/types';

import NieuwsArtikelContent from '../NieuwsArtikelContent';

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ alt, src }: { alt: string; src: string }) => (
    <img alt={alt} src={src} />
  ),
}));

jest.mock('@/components/layout', () => ({
  UnifiedLayout: ({
    children,
    title,
  }: {
    children: ReactNode;
    title?: string;
  }) => (
    <div>
      <h1>{title}</h1>
      {children}
    </div>
  ),
}));
jest.mock('@/components/breadcrumb', () => ({
  __esModule: true,
  default: () => null,
}));

const basePost: NewsArticleView = {
  slug: 'nieuwe-regels',
  title: 'Nieuwe regels voor 2027',
  summary: 'Wat verandert er voor u?',
  publishedAt: '2026-12-01T10:00:00Z',
  updatedAt: '2026-12-02T10:00:00Z',
  category: { name: 'Verzekeringen', slug: 'verzekeringen' },
  attachments: [],
  body: {
    root: {
      type: 'root',
      children: [
        {
          type: 'paragraph',
          children: [{ type: 'text', text: 'Hoofdtekst', format: 0 }],
        },
      ],
    },
  } as unknown as NewsArticleView['body'],
};

describe('NieuwsArtikelContent', () => {
  it('renders title, category, summary, body and back link', () => {
    render(<NieuwsArtikelContent post={basePost} />);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Nieuwe regels voor 2027',
      }),
    ).toBeVisible();
    expect(screen.getByText('Verzekeringen')).toBeInTheDocument();
    expect(screen.getByText('Wat verandert er voor u?')).toBeInTheDocument();
    expect(screen.getByText('Hoofdtekst')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Terug naar het nieuwsoverzicht/ }),
    ).toHaveAttribute('href', '/nieuws');
  });

  it('omits the lead photo and attachments when absent', () => {
    render(<NieuwsArtikelContent post={basePost} />);
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Bijlagen' })).toBeNull();
  });

  it('renders the lead photo when present', () => {
    render(
      <NieuwsArtikelContent
        post={{
          ...basePost,
          leadPhoto: {
            url: '/media/foto.jpg',
            alt: 'Een kantoor',
            width: 800,
            height: 600,
          },
        }}
      />,
    );
    expect(screen.getByRole('img', { name: 'Een kantoor' })).toHaveAttribute(
      'src',
      '/media/foto.jpg',
    );
  });

  it('renders the attachments section when present', () => {
    render(
      <NieuwsArtikelContent
        post={{
          ...basePost,
          attachments: [
            {
              title: 'Jaarverslag',
              url: '/media/jaarverslag.pdf',
              filesize: 1024,
              mimeType: 'application/pdf',
            },
          ],
        }}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Bijlagen' })).toBeVisible();
    expect(screen.getByRole('link', { name: /Jaarverslag/ })).toHaveAttribute(
      'href',
      '/media/jaarverslag.pdf',
    );
  });
});
