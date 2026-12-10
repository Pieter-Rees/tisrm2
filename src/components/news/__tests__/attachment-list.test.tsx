import { render, screen } from '@/__mocks__/test-utils';

import AttachmentList, {
  formatAttachmentLabel,
} from '@/components/news/attachment-list';

const pdf = {
  title: 'Jaarverslag',
  url: '/media/jaarverslag.pdf',
  filesize: 1.2 * 1024 * 1024,
  mimeType: 'application/pdf',
};

describe('formatAttachmentLabel', () => {
  it('combines title, type and size', () => {
    expect(formatAttachmentLabel(pdf)).toBe('Jaarverslag (PDF, 1,2 MB)');
  });
});

describe('AttachmentList', () => {
  it('renders nothing for an empty list', () => {
    const { container } = render(<AttachmentList attachments={[]} />);
    expect(container.firstElementChild).toBeEmptyDOMElement();
  });

  it('renders a labelled section with the heading "Bijlagen"', () => {
    render(<AttachmentList attachments={[pdf]} />);
    const heading = screen.getByRole('heading', { name: 'Bijlagen' });
    expect(screen.getByRole('region', { name: 'Bijlagen' })).toHaveAttribute(
      'aria-labelledby',
      heading.id,
    );
  });

  it('keeps list semantics on the unstyled attachment list', () => {
    render(<AttachmentList attachments={[pdf]} />);
    expect(screen.getByRole('list')).toHaveAttribute('role', 'list');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });

  it('links each attachment to its url', () => {
    render(
      <AttachmentList
        attachments={[
          pdf,
          {
            title: 'Foto',
            url: '/media/foto.png',
            filesize: 2048,
            mimeType: 'image/png',
          },
        ]}
      />,
    );
    expect(
      screen.getByRole('link', { name: 'Jaarverslag (PDF, 1,2 MB)' }),
    ).toHaveAttribute('href', '/media/jaarverslag.pdf');
    expect(
      screen.getByRole('link', { name: 'Foto (PNG, 2 KB)' }),
    ).toHaveAttribute('href', '/media/foto.png');
  });
});
