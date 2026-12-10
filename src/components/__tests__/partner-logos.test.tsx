import { render, screen, within } from '@/__mocks__/test-utils';

import PartnerLogos from '@/components/partner-logos';

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ alt, src }: { alt: string; src: string }) => (
    <img alt={alt} src={src} />
  ),
}));

const partners = [
  { src: '/logos/partners/allianz.png', name: 'Allianz' },
  { src: '/logos/partners/das.png', name: 'DAS' },
  { src: '/logos/partners/de-goudse.png', name: 'De Goudse' },
  { src: '/logos/partners/de-vereende.png', name: 'de Vereende' },
  { src: '/logos/partners/heralife.png', name: 'HeraLife' },
  { src: '/logos/partners/hienfeld.png', name: 'Hienfeld' },
  { src: '/logos/partners/klap.png', name: 'Klap' },
  {
    src: '/logos/partners/nationale-nederlanden.png',
    name: 'Nationale-Nederlanden',
  },
  {
    src: '/logos/partners/polaris-assuradeuren.png',
    name: 'Polaris Assuradeuren',
  },
  {
    src: '/logos/partners/polaris-werk-vitaal-en-verzekeren.png',
    name: 'Polaris Werk, vitaal & verzekeren',
  },
  {
    src: '/logos/partners/turien-en-co.png',
    name: 'Turien & Co Assuradeuren',
  },
  { src: '/logos/partners/vcn.png', name: 'VCN' },
] as const;

describe('PartnerLogos', () => {
  it('renders the section heading', () => {
    render(<PartnerLogos />);

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Onze verzekeraars en partners',
      }),
    ).toBeInTheDocument();
  });

  it('exposes the partner grid as a list with twelve items', () => {
    render(<PartnerLogos />);

    const list = screen.getByRole('list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(12);
  });

  it('renders each partner with a decorative logo and visible name', () => {
    render(<PartnerLogos />);

    const images = screen.getAllByRole('presentation');
    expect(images).toHaveLength(12);

    partners.forEach(({ src, name }, index) => {
      expect(images[index]).toHaveAttribute('src', src);
      expect(images[index]).toHaveAttribute('alt', '');
      expect(src).toMatch(/^\/logos\/partners\//);
      expect(screen.getByText(name)).toBeInTheDocument();
    });
  });
});
