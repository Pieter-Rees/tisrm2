import { render, screen } from '@/__mocks__/test-utils';

import { ContentLink } from '@/components/content/content-blocks';

describe('ContentLink', () => {
  it('passes ariaLabel through as aria-label', () => {
    render(
      <ContentLink href="/a" label="Lees meer" ariaLabel="Lees meer: A" />,
    );
    const link = screen.getByRole('link', { name: 'Lees meer: A' });
    expect(link).toHaveAttribute('aria-label', 'Lees meer: A');
    expect(link).toHaveAttribute('href', '/a');
  });

  it('has no aria-label when not given', () => {
    render(<ContentLink href="/a" label="Lees meer" />);
    expect(screen.getByRole('link', { name: 'Lees meer' })).not.toHaveAttribute(
      'aria-label',
    );
  });
});
