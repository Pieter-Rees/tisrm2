import { render, screen } from '@/__mocks__/test-utils';
import React from 'react';

import MediaPlaceholder from '@/components/content/media-placeholder';

describe('MediaPlaceholder', () => {
  it('renders the default label', () => {
    render(<MediaPlaceholder />);
    expect(screen.getByText('Foto volgt')).toBeInTheDocument();
  });

  it('renders a custom label', () => {
    render(<MediaPlaceholder label="Beeld volgt" />);
    expect(screen.getByText('Beeld volgt')).toBeInTheDocument();
  });

  it('renders a note only when passed', () => {
    const { rerender } = render(<MediaPlaceholder />);
    expect(screen.queryByText('Fotokeuze nog te bepalen')).not.toBeInTheDocument();

    rerender(<MediaPlaceholder note="Fotokeuze nog te bepalen" />);
    expect(screen.getByText('Fotokeuze nog te bepalen')).toBeInTheDocument();
  });
});