import { render, screen } from '@/__mocks__/test-utils';

import RichText from '@/components/content/rich-text';

type Node = Record<string, unknown>;

const text = (value: string, format = 0): Node => ({
  type: 'text',
  text: value,
  format,
});
const paragraph = (...children: Node[]): Node => ({
  type: 'paragraph',
  children,
});
const heading = (tag: string, value: string): Node => ({
  type: 'heading',
  tag,
  children: [text(value)],
});
const listItem = (...children: Node[]): Node => ({
  type: 'listitem',
  children,
});
const list = (listType: string, ...items: Node[]): Node => ({
  type: 'list',
  listType,
  children: items,
});
const link = (
  url: string | undefined,
  newTab: boolean | undefined,
  value: string,
): Node => ({
  type: 'link',
  fields: { url, newTab },
  children: [text(value)],
});

const renderContent = (...children: Node[]) =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  render(<RichText content={{ root: { type: 'root', children } } as any} />);

describe('RichText', () => {
  it.each([null, undefined])('renders nothing for %p content', content => {
    const { container } = render(<RichText content={content} />);
    expect(container.firstElementChild).toBeEmptyDOMElement();
  });

  it('renders nothing for a root without children', () => {
    const { container } = renderContent();
    expect(container.firstElementChild).toBeEmptyDOMElement();
  });

  it('renders bold and italic from the format bitmask', () => {
    renderContent(
      paragraph(
        text('vet', 1),
        text('schuin', 2),
        text('beide', 3),
        text('gewoon'),
      ),
    );
    expect(screen.getByText('vet').closest('strong')).toBeInTheDocument();
    expect(screen.getByText('schuin').closest('em')).toBeInTheDocument();
    expect(screen.getByText('schuin').closest('strong')).toBeNull();
    const both = screen.getByText('beide');
    expect(both.closest('em')).toBeInTheDocument();
    expect(both.closest('strong')).toBeInTheDocument();
    expect(screen.getByText(/gewoon/).closest('strong')).toBeNull();
    expect(screen.getByText(/gewoon/).closest('em')).toBeNull();
  });

  it('skips empty paragraphs', () => {
    renderContent({ type: 'paragraph', children: [] }, paragraph(text('x')));
    expect(screen.getByText('x')).toBeInTheDocument();
  });

  it('renders h2 with a slug id and h3 without id', () => {
    renderContent(heading('h2', 'Wat verandert er?'), heading('h3', 'Detail'));
    expect(
      screen.getByRole('heading', { level: 2, name: 'Wat verandert er?' }),
    ).toHaveAttribute('id', 'wat-verandert-er');
    expect(
      screen.getByRole('heading', { level: 3, name: 'Detail' }),
    ).not.toHaveAttribute('id');
  });

  it('makes ids unique for duplicate headings', () => {
    renderContent(
      heading('h2', 'Kosten'),
      heading('h2', 'Kosten'),
      heading('h2', 'Kosten'),
    );
    const ids = screen
      .getAllByRole('heading', { level: 2 })
      .map(h => h.getAttribute('id'));
    expect(ids).toEqual(['kosten', 'kosten-2', 'kosten-3']);
  });

  it('renders h1 as h2 and h4-h6 as h3', () => {
    renderContent(
      heading('h1', 'Een'),
      heading('h4', 'Vier'),
      heading('h5', 'Vijf'),
      heading('h6', 'Zes'),
    );
    expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Een' }),
    ).toBeVisible();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3);
  });

  it('renders a bullet list', () => {
    renderContent(
      list('bullet', listItem(text('een')), listItem(text('twee'))),
    );
    expect(document.querySelector('ul')).toBeInTheDocument();
    expect(document.querySelector('ol')).toBeNull();
    expect(document.querySelector('ul')).toHaveAttribute('role', 'list');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('renders a numbered list with a counter', () => {
    renderContent(
      list('number', listItem(text('eerste')), listItem(text('tweede'))),
    );
    expect(document.querySelector('ol')).toHaveAttribute('role', 'list');
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('1eerste');
    expect(items[1]).toHaveTextContent('2tweede');
  });

  it('renders nested lists inside a list item', () => {
    renderContent(
      list(
        'bullet',
        listItem(text('bovenste'), list('bullet', listItem(text('onderste')))),
      ),
    );
    expect(document.querySelectorAll('ul')).toHaveLength(2);
    expect(screen.getByText('onderste')).toBeInTheDocument();
  });

  it('does not count nesting-only items in the number counter', () => {
    renderContent(
      list(
        'number',
        listItem(text('eerste')),
        listItem(list('number', listItem(text('genest')))),
        listItem(text('tweede')),
      ),
    );
    const outer = document.querySelector('ol') as HTMLElement;
    const topItems = Array.from(outer.children);
    expect(topItems).toHaveLength(3);
    expect(topItems[0]).toHaveTextContent('1eerste');
    expect(topItems[1]).toHaveTextContent('1genest');
    expect(topItems[2]).toHaveTextContent('2tweede');
  });

  it('renders a quote as blockquote', () => {
    renderContent({ type: 'quote', children: [text('Citaat')] });
    expect(
      screen.getByText('Citaat').closest('blockquote'),
    ).toBeInTheDocument();
  });

  it('renders a linebreak', () => {
    renderContent(paragraph(text('a'), { type: 'linebreak' }, text('b')));
    expect(document.querySelector('br')).toBeInTheDocument();
  });

  it('renders internal links through next/link', () => {
    renderContent(paragraph(link('/contact', false, 'Contact')));
    const a = screen.getByRole('link', { name: 'Contact' });
    expect(a).toHaveAttribute('href', '/contact');
    expect(a).not.toHaveAttribute('target');
  });

  it('renders external links as plain anchors', () => {
    renderContent(paragraph(link('https://example.com', false, 'Extern')));
    const a = screen.getByRole('link', { name: 'Extern' });
    expect(a).toHaveAttribute('href', 'https://example.com');
    expect(a).not.toHaveAttribute('target');
    expect(a).not.toHaveAttribute('rel');
  });

  it('opens newTab links safely and announces the new window', () => {
    renderContent(paragraph(link('https://example.com', true, 'Nieuw')));
    const a = screen.getByRole('link', {
      name: 'Nieuw (opent in nieuw venster)',
    });
    expect(a).toHaveAttribute('target', '_blank');
    expect(a).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('announces the new window on internal newTab links too', () => {
    renderContent(paragraph(link('/contact', true, 'Contact')));
    expect(
      screen.getByRole('link', { name: 'Contact (opent in nieuw venster)' }),
    ).toHaveAttribute('target', '_blank');
  });

  it('adds no new-window text to same-tab links', () => {
    renderContent(paragraph(link('/contact', false, 'Contact')));
    expect(screen.queryByText(/opent in nieuw venster/)).toBeNull();
  });

  it('renders in-page anchors as plain anchors', () => {
    renderContent(paragraph(link('#kosten', false, 'Naar kosten')));
    expect(screen.getByRole('link', { name: 'Naar kosten' })).toHaveAttribute(
      'href',
      '#kosten',
    );
  });

  it('falls back to the legacy node.url and handles autolink', () => {
    renderContent(
      paragraph({
        type: 'autolink',
        url: 'https://example.org',
        children: [text('auto')],
      }),
    );
    expect(screen.getByRole('link', { name: 'auto' })).toHaveAttribute(
      'href',
      'https://example.org',
    );
  });

  it.each([
    'javascript:alert(1)',
    'data:text/html,x',
    'vbscript:msgbox(1)',
    '//evil.com',
    '/\\evil.com',
    ' /contact',
    'java\tscript:alert(1)',
    undefined,
  ])('renders only the text for unsafe link %p', url => {
    renderContent(paragraph(link(url, false, 'Onveilig')));
    expect(screen.getByText('Onveilig')).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
    expect(document.querySelector('a')).toBeNull();
  });

  it('renders the children of unknown nodes', () => {
    renderContent({ type: 'mystery', children: [text('binnenin')] });
    expect(screen.getByText('binnenin')).toBeInTheDocument();
  });

  it('renders text of unknown leaf nodes and ignores empty ones', () => {
    renderContent({ type: 'mystery', text: 'los' }, { type: 'mystery' });
    expect(screen.getByText('los')).toBeInTheDocument();
  });

  it('renders markup in text as text, never as HTML', () => {
    renderContent(paragraph(text('<script>alert(1)</script><b>x</b>')));
    expect(
      screen.getByText('<script>alert(1)</script><b>x</b>'),
    ).toBeInTheDocument();
    expect(document.querySelector('script')).toBeNull();
    expect(document.querySelector('b')).toBeNull();
  });

  it('never uses dangerouslySetInnerHTML', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const source = require('fs').readFileSync(
      require.resolve('@/components/content/rich-text'),
      'utf8',
    ) as string;
    expect(source).not.toContain('dangerouslySetInnerHTML');
  });
});
