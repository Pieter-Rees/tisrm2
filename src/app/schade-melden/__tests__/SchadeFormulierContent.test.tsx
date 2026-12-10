import { render, screen } from '@/__mocks__/test-utils';
import React from 'react';

import { NAVIGATION_ROUTES } from '@/constants/app';

import SchadeFormulierContent from '../formulier/SchadeFormulierContent';

jest.mock('@/components/layout', () => ({
  UnifiedLayout: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

jest.mock('@/components/breadcrumb', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('@/components/content', () => {
  const actual = jest.requireActual('@/components/content');
  return {
    ...actual,
    PageCta: () => null,
  };
});

jest.mock('../formulier/DamageForm', () => ({
  __esModule: true,
  default: () => <div data-testid="damage-form-stub" />,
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

describe('SchadeFormulierContent', () => {
  it('puts the form first and links back to the info page', () => {
    render(<SchadeFormulierContent />);

    const formStub = screen.getByTestId('damage-form-stub');
    const backLink = screen.getByRole('link', {
      name: 'Lees hoe schade melden werkt',
    });

    expectPrecedesInDocument(formStub, backLink);
    expect(backLink).toHaveAttribute('href', NAVIGATION_ROUTES.damageReport);
  });
});