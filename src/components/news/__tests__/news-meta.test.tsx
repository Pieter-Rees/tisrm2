import { render, screen } from '@/__mocks__/test-utils';

import NewsMeta from '@/components/news/news-meta';

describe('NewsMeta', () => {
  it('shows the category name', () => {
    render(
      <NewsMeta
        categoryName="Verzekeringen"
        publishedAt="2026-12-09T23:30:00Z"
      />,
    );
    expect(screen.getByText('Verzekeringen')).toBeInTheDocument();
  });

  it('hides the separator from assistive technology', () => {
    render(
      <NewsMeta
        categoryName="Verzekeringen"
        publishedAt="2026-12-09T23:30:00Z"
      />,
    );
    expect(screen.getByText('·')).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders a time element with the ISO value and Dutch text', () => {
    const { container } = render(
      <NewsMeta
        categoryName="Verzekeringen"
        publishedAt="2026-12-09T23:30:00Z"
      />,
    );
    const time = container.querySelector('time');
    expect(time).toHaveAttribute('datetime', '2026-12-09T23:30:00Z');
    expect(time).toHaveTextContent('10 december 2026');
  });
});
