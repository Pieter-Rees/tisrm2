import { render, screen } from '@/__mocks__/test-utils';

import NewsPagination from '@/components/news/news-pagination';

describe('NewsPagination', () => {
  it.each([0, 1])('renders nothing for totalPages %i', totalPages => {
    const { container } = render(
      <NewsPagination currentPage={1} totalPages={totalPages} />,
    );
    expect(container.firstElementChild).toBeEmptyDOMElement();
  });

  it('shows only "Volgende" on the first page', () => {
    render(<NewsPagination currentPage={1} totalPages={3} />);
    expect(
      screen.queryByRole('link', { name: 'Vorige pagina' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Volgende pagina' }),
    ).toHaveAttribute('href', '/nieuws?pagina=2#berichten');
  });

  it('shows only "Vorige" on the last page', () => {
    render(<NewsPagination currentPage={3} totalPages={3} />);
    expect(
      screen.queryByRole('link', { name: 'Volgende pagina' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Vorige pagina' })).toHaveAttribute(
      'href',
      '/nieuws?pagina=2#berichten',
    );
  });

  it('shows both links with rel prev/next on a middle page', () => {
    render(<NewsPagination currentPage={3} totalPages={5} />);
    const prev = screen.getByRole('link', { name: 'Vorige pagina' });
    const next = screen.getByRole('link', { name: 'Volgende pagina' });
    expect(prev).toHaveAttribute('rel', 'prev');
    expect(prev).toHaveTextContent('Vorige');
    expect(next).toHaveAttribute('rel', 'next');
    expect(next).toHaveTextContent('Volgende');
  });

  it('shows the page status', () => {
    render(<NewsPagination currentPage={2} totalPages={4} />);
    expect(screen.getByText('Pagina 2 van 4')).toBeInTheDocument();
  });

  it('keeps the category in both hrefs', () => {
    render(<NewsPagination currentPage={3} totalPages={5} categorie="tips" />);
    expect(screen.getByRole('link', { name: 'Vorige pagina' })).toHaveAttribute(
      'href',
      '/nieuws?categorie=tips&pagina=2#berichten',
    );
    expect(
      screen.getByRole('link', { name: 'Volgende pagina' }),
    ).toHaveAttribute('href', '/nieuws?categorie=tips&pagina=4#berichten');
  });

  it('omits pagina from "Vorige" on page 2', () => {
    render(<NewsPagination currentPage={2} totalPages={3} categorie="tips" />);
    const href = screen
      .getByRole('link', { name: 'Vorige pagina' })
      .getAttribute('href');
    expect(href).toBe('/nieuws?categorie=tips#berichten');
    expect(href).not.toContain('pagina');
  });
});
