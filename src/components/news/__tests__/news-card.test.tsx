import { render, screen } from '@/__mocks__/test-utils';

import NewsCard from '@/components/news/news-card';

jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ alt, src }: { alt: string; src: string }) => (
    <img alt={alt} src={src} />
  ),
}));

const post = {
  slug: 'nieuwe-regels',
  title: 'Nieuwe regels voor 2027',
  summary: 'Wat verandert er?',
  publishedAt: '2026-12-09T23:30:00Z',
  category: { name: 'Verzekeringen', slug: 'verzekeringen' },
};

const renderCard = (p = post) =>
  render(
    <ul>
      <NewsCard post={p} />
    </ul>,
  );

describe('NewsCard', () => {
  it('renders as a list item', () => {
    renderCard();
    expect(screen.getByRole('listitem')).toBeInTheDocument();
  });

  it('renders the title as an h2 link to the article', () => {
    renderCard();
    const heading = screen.getByRole('heading', {
      level: 2,
      name: 'Nieuwe regels voor 2027',
    });
    expect(heading.querySelector('a')).toHaveAttribute(
      'href',
      '/nieuws/nieuwe-regels',
    );
  });

  it('shows category, summary and the published time', () => {
    const { container } = renderCard();
    expect(screen.getByText('Verzekeringen')).toBeInTheDocument();
    expect(screen.getByText('Wat verandert er?')).toBeInTheDocument();
    const time = container.querySelector('time');
    expect(time).toHaveAttribute('datetime', post.publishedAt);
    expect(time).toHaveTextContent('10 december 2026');
  });

  it('renders no image without a lead photo', () => {
    renderCard();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renders the lead photo with alt text', () => {
    renderCard({
      ...post,
      leadPhoto: {
        url: '/media/foto.jpg',
        alt: 'Een kantoor',
        width: 800,
        height: 450,
      },
    } as typeof post);
    expect(screen.getByRole('img', { name: 'Een kantoor' })).toHaveAttribute(
      'src',
      '/media/foto.jpg',
    );
  });

  it('has a read-more link with a descriptive accessible name', () => {
    renderCard();
    const link = screen.getByRole('link', {
      name: 'Lees het bericht: Nieuwe regels voor 2027',
    });
    expect(link).toHaveAttribute('href', '/nieuws/nieuwe-regels');
    expect(link).toHaveTextContent('Lees het bericht');
  });
});
