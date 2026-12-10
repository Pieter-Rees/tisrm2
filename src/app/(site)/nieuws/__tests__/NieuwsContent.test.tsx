import { render, screen } from '@/__mocks__/test-utils';
import type { ReactNode } from 'react';

import NieuwsContent from '../NieuwsContent';

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ alt, src }: { alt: string; src: string }) => (
    <img alt={alt} src={src} />
  ),
}));

jest.mock('@/components/layout', () => ({
  UnifiedLayout: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
}));
jest.mock('@/components/breadcrumb', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('@/components/page-hero', () => ({
  __esModule: true,
  default: ({ title }: { title: string }) => <h1>{title}</h1>,
}));

const categories = [
  { name: 'Verzekeringen', slug: 'verzekeringen' },
  { name: 'Kantoor', slug: 'kantoor' },
];

const posts = [1, 2].map(n => ({
  slug: `bericht-${n}`,
  title: `Bericht ${n}`,
  summary: `Samenvatting ${n}`,
  publishedAt: '2026-12-01T10:00:00Z',
  category: categories[0]!,
}));

const NO_POSTS = 'Er zijn nog geen nieuwsberichten. Kijk binnenkort nog eens.';
const EMPTY_CATEGORY = 'Er zijn geen berichten in deze categorie.';

describe('NieuwsContent', () => {
  it('shows only the message when nothing is published', () => {
    render(
      <NieuwsContent
        posts={[]}
        categories={[]}
        currentPage={1}
        totalPages={1}
      />,
    );
    expect(screen.getByText(NO_POSTS)).toBeInTheDocument();
    expect(screen.queryByText(EMPTY_CATEGORY)).toBeNull();
    expect(screen.queryByText('Alle berichten')).toBeNull();
    expect(screen.queryByRole('navigation', { name: /pagina/i })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Volgende pagina' })).toBeNull();
  });

  it('shows the empty-category fallback with a link to all posts', () => {
    render(
      <NieuwsContent
        posts={[]}
        categories={categories}
        activeSlug="kantoor"
        currentPage={1}
        totalPages={1}
      />,
    );
    expect(screen.getByText(EMPTY_CATEGORY)).toBeInTheDocument();
    expect(screen.queryByText(NO_POSTS)).toBeNull();
    expect(
      screen.getByRole('link', { name: /Bekijk alle berichten/ }),
    ).toHaveAttribute('href', '/nieuws');
    // The filter stays visible so the visitor can switch category.
    expect(screen.getByText('Kantoor')).toBeInTheDocument();
  });

  it('renders the grid and pagination', () => {
    render(
      <NieuwsContent
        posts={posts}
        categories={categories}
        currentPage={2}
        totalPages={3}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Bericht 1' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Bericht 2' })).toBeVisible();
    expect(screen.queryByText(NO_POSTS)).toBeNull();
    expect(screen.queryByText(EMPTY_CATEGORY)).toBeNull();
    expect(
      screen.getByRole('heading', { name: 'Bericht 1' }).closest('ul'),
    ).toHaveAttribute('role', 'list');
    expect(screen.getByRole('link', { name: 'Vorige pagina' })).toHaveAttribute(
      'href',
      '/nieuws#berichten',
    );
    expect(
      screen.getByRole('link', { name: 'Volgende pagina' }),
    ).toHaveAttribute('href', '/nieuws?pagina=3#berichten');
  });

  it('marks the active category and keeps it in pagination links', () => {
    render(
      <NieuwsContent
        posts={posts}
        categories={categories}
        activeSlug="verzekeringen"
        currentPage={1}
        totalPages={2}
      />,
    );
    expect(
      document.querySelector('[aria-current="page"], [aria-current="true"]'),
    ).toHaveTextContent('Verzekeringen');
    const next = screen.getByRole('link', { name: 'Volgende pagina' });
    expect(next.getAttribute('href')).toContain('categorie=verzekeringen');
    expect(next.getAttribute('href')).toContain('pagina=2');
  });
});
