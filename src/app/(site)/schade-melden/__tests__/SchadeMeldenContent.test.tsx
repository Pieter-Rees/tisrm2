import { render, screen } from '@/__mocks__/test-utils';
import React from 'react';

import { NAVIGATION_ROUTES } from '@/constants/app';

import SchadeMeldenContent from '../SchadeMeldenContent';

jest.mock('@/components/layout', () => ({
  UnifiedLayout: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

jest.mock('@/components/breadcrumb', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: React.ReactNode;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

function expectPrecedesInDocument(earlier: Node, later: Node) {
  expect(
    earlier.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
}

describe('SchadeMeldenContent', () => {
  it('promotes the online form ahead of the on-scene steps', () => {
    render(<SchadeMeldenContent />);

    const primaryCta = screen.getByRole('link', {
      name: 'Direct schade melden',
    });
    expect(primaryCta).toHaveAttribute(
      'href',
      NAVIGATION_ROUTES.damageReportForm,
    );

    expect(
      screen.queryByRole('button', { name: /schade versturen/i }),
    ).not.toBeInTheDocument();

    const sceneHeading = screen.getByRole('heading', {
      level: 2,
      name: 'Schade met uw voertuig: acht stappen ter plekke',
    });
    expectPrecedesInDocument(primaryCta, sceneHeading);
  });

  it('embeds an accessible instruction video instead of the placeholder', () => {
    const { container } = render(<SchadeMeldenContent />);

    expect(screen.queryByText('Video volgt')).not.toBeInTheDocument();

    const heading = screen.getByRole('heading', {
      level: 2,
      name: 'Instructievideo: schade met uw voertuig melden',
    });
    expect(heading).toHaveAttribute('id', 'schadeVideoHeading');

    const video = container.querySelector('video');
    expect(video).not.toBeNull();
    expect(video).toHaveAttribute('src', '/videos/schade-wat-te-doen.mp4');
    expect(video).toHaveAttribute(
      'poster',
      '/videos/schade-wat-te-doen-poster.jpg',
    );
    expect(video).toHaveAttribute('controls');
    expect(video).toHaveAttribute('preload', 'metadata');
    expect(video).not.toHaveAttribute('autoplay');
    expect(video).not.toHaveAttribute('loop');
    expect(video).toHaveAttribute('aria-labelledby', 'schadeVideoHeading');
  });
});
