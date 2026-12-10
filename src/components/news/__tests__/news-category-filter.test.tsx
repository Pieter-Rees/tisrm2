import { render, screen } from '@/__mocks__/test-utils';

import NewsCategoryFilter from '@/components/news/news-category-filter';

const categories = [
  { name: 'Nieuws', slug: 'nieuws' },
  { name: 'Tips', slug: 'tips' },
];

describe('NewsCategoryFilter', () => {
  it('renders nothing without categories', () => {
    const { container } = render(<NewsCategoryFilter categories={[]} />);
    expect(container.firstElementChild).toBeEmptyDOMElement();
  });

  it('renders a "Categorieën" nav with "Alle berichten" first', () => {
    render(<NewsCategoryFilter categories={categories} />);
    expect(
      screen.getByRole('navigation', { name: 'Categorieën' }),
    ).toBeInTheDocument();
    const links = screen.getAllByRole('link');
    expect(links.map(l => l.textContent)).toEqual([
      'Alle berichten',
      'Nieuws',
      'Tips',
    ]);
  });

  it('keeps list semantics on the unstyled chip list', () => {
    render(<NewsCategoryFilter categories={categories} />);
    const list = screen.getByRole('list');
    expect(list.tagName).toBe('UL');
    expect(list).toHaveAttribute('role', 'list');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('builds hrefs for the overview and each category', () => {
    render(<NewsCategoryFilter categories={categories} />);
    expect(
      screen.getByRole('link', { name: 'Alle berichten' }),
    ).toHaveAttribute('href', '/nieuws#berichten');
    expect(screen.getByRole('link', { name: 'Tips' })).toHaveAttribute(
      'href',
      '/nieuws?categorie=tips#berichten',
    );
  });

  it('marks "Alle berichten" current when no slug is active', () => {
    render(<NewsCategoryFilter categories={categories} />);
    expect(
      screen.getByRole('link', { name: 'Alle berichten' }),
    ).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Tips' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('marks only the matching category current for a known slug', () => {
    render(<NewsCategoryFilter categories={categories} activeSlug="tips" />);
    expect(screen.getByRole('link', { name: 'Tips' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(
      screen.getByRole('link', { name: 'Alle berichten' }),
    ).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Nieuws' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('marks nothing current for an unknown slug', () => {
    render(
      <NewsCategoryFilter categories={categories} activeSlug="onbekend" />,
    );
    screen
      .getAllByRole('link')
      .forEach(link => expect(link).not.toHaveAttribute('aria-current'));
  });
});
