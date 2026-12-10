import { render, screen } from '@testing-library/react';
import React from 'react';

import ContactMap from '@/components/contact-map';
import { CONTACT_INFO } from '@/constants/app';

const mapTitle =
  'Kaart met de locatie van TIS Risk Managers aan de Muiderstraat 1 in Amsterdam';

describe('ContactMap', () => {
  const { latitude, longitude } = CONTACT_INFO.address.coordinates;

  it('renders an embed iframe with an accessible title and marker coordinates', () => {
    render(<ContactMap />);

    const mapFrame = screen.getByTitle(mapTitle);
    expect(mapFrame).toHaveAttribute('loading', 'lazy');
    expect(mapFrame).toHaveAttribute(
      'src',
      expect.stringContaining(`marker=${latitude},${longitude}`),
    );
  });

  it('links to OpenStreetMap in a new tab with noopener', () => {
    render(<ContactMap />);

    const externalLink = screen.getByRole('link', {
      name: 'Bekijk op OpenStreetMap',
    });
    expect(externalLink).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:\/\/www\.openstreetmap\.org\//),
    );
    expect(externalLink).toHaveAttribute('target', '_blank');
    expect(externalLink).toHaveAttribute('rel', expect.stringContaining('noopener'));
  });
});