import { render, screen } from '@/__mocks__/test-utils';

import PageHero from '@/components/page-hero';

const baseProps = {
  title: 'Test hero title',
  description: 'Test hero description',
  ctaLabel: 'Call to action',
  ctaHref: '/contact',
};

function getCoverHeroImage(container: HTMLElement) {
  const hiddenBackground = container.querySelector('[aria-hidden="true"]');
  expect(hiddenBackground).not.toBeNull();
  const image = hiddenBackground!.querySelector('img');
  expect(image).not.toBeNull();
  return image!;
}

describe('PageHero', () => {
  it('renders title, description and CTA with a cover image', () => {
    const { container } = render(
      <PageHero {...baseProps} image="/1.webp" imageAlt="Office entrance" />,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: baseProps.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(baseProps.description)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: baseProps.ctaLabel }),
    ).toHaveAttribute('href', baseProps.ctaHref);
    const hiddenBackground = container.querySelector('[aria-hidden="true"]');
    expect(hiddenBackground).not.toBeNull();
    const image = hiddenBackground!.querySelector('img');
    expect(image).toHaveAttribute('src', '/1.webp');
    expect(image).toHaveAttribute('alt', '');
  });

  it('renders title, description and CTA without an image', () => {
    const { container } = render(<PageHero {...baseProps} />);

    expect(
      screen.getByRole('heading', { level: 1, name: baseProps.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(baseProps.description)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: baseProps.ctaLabel }),
    ).toHaveAttribute('href', baseProps.ctaHref);
    expect(screen.getByText('Foto volgt')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();

    const hiddenBackground = container.querySelector('[aria-hidden="true"]');
    expect(hiddenBackground).toHaveTextContent('Foto volgt');
  });

  it('renders title, description and CTA with withoutImage', () => {
    const { container } = render(<PageHero {...baseProps} withoutImage />);

    expect(
      screen.getByRole('heading', { level: 1, name: baseProps.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(baseProps.description)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: baseProps.ctaLabel }),
    ).toHaveAttribute('href', baseProps.ctaHref);
    expect(screen.queryByText('Foto volgt')).toBeNull();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
  });

  it('loads the cover hero image eagerly', () => {
    const { container } = render(
      <PageHero {...baseProps} image="/1.webp" imageAlt="Office entrance" />,
    );

    expect(getCoverHeroImage(container)).toHaveAttribute('loading', 'eager');
  });
});
