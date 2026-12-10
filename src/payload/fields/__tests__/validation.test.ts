import { isSafeHref } from '@/lib/safe-url';

import {
  getPasswordViolation,
  isAllowedLinkUrl,
  LINK_URL_MESSAGE,
  optionalTextLength,
  textLength,
  validateLinkUrl,
} from '../validation';

describe('isAllowedLinkUrl', () => {
  it.each([
    'https://example.com',
    'http://example.com/pad?x=1#a',
    'mailto:info@tisrm.nl',
    'tel:+31206368191',
    '/kennisbank/avb',
    '#contact',
  ])('allows %s', url => {
    expect(isAllowedLinkUrl(url)).toBe(true);
  });

  it.each([
    'javascript:alert(1)',
    ' JaVaScRiPt:alert(1)',
    'JAVASCRIPT:alert(1)',
    'java\tscript:alert(1)',
    'java\nscript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    ' DaTa:text/html;base64,AAAA',
    'vbscript:msgbox(1)',
    'file:///etc/passwd',
    '//evil.example.com',
    'ftp://example.com',
    'example.com',
    '',
    '   ',
    'https://',
    'mailto:',
    'https://exa mple.com',
    '  https://example.com  ',
    '?pagina=2',
    '/\\evil.example.com',
    '#',
  ])('refuses %j', url => {
    expect(isAllowedLinkUrl(url)).toBe(false);
  });

  it('refuses non-strings', () => {
    expect(isAllowedLinkUrl(undefined)).toBe(false);
    expect(isAllowedLinkUrl(null)).toBe(false);
    expect(isAllowedLinkUrl(42)).toBe(false);
  });

  it('is the shared allowlist the renderer uses', () => {
    expect(isAllowedLinkUrl).toBe(isSafeHref);
  });

  it('validateLinkUrl returns true or the Dutch message', () => {
    expect(validateLinkUrl('https://tisrm.nl')).toBe(true);
    expect(validateLinkUrl('javascript:alert(1)')).toBe(LINK_URL_MESSAGE);
  });
});

describe('textLength', () => {
  const validate = textLength(10, 20);

  it('requires a value', () => {
    expect(validate('')).toBe('Dit veld is verplicht.');
    expect(validate('   ')).toBe('Dit veld is verplicht.');
    expect(validate(undefined)).toBe('Dit veld is verplicht.');
  });

  it('enforces min and max on the trimmed length', () => {
    expect(validate('kort')).toBe('Gebruik minimaal 10 tekens (nu 4).');
    expect(validate('x'.repeat(21))).toBe(
      'Gebruik maximaal 20 tekens (nu 21).',
    );
    expect(validate('x'.repeat(10))).toBe(true);
    expect(validate('x'.repeat(20))).toBe(true);
    expect(validate(`  ${'x'.repeat(10)}  `)).toBe(true);
  });
});

describe('optionalTextLength', () => {
  const validate = optionalTextLength(70, 160);

  it('accepts empty values', () => {
    expect(validate('')).toBe(true);
    expect(validate(undefined)).toBe(true);
    expect(validate('  ')).toBe(true);
  });

  it('applies the range when filled', () => {
    expect(validate('kort')).toBe('Gebruik minimaal 70 tekens (nu 4).');
    expect(validate('x'.repeat(161))).toBe(
      'Gebruik maximaal 160 tekens (nu 161).',
    );
    expect(validate('x'.repeat(100))).toBe(true);
  });
});

describe('getPasswordViolation', () => {
  it('ignores absent passwords', () => {
    expect(getPasswordViolation(undefined)).toBeNull();
    expect(getPasswordViolation('')).toBeNull();
  });

  it('refuses short passwords and accepts 12+', () => {
    expect(getPasswordViolation('kort')).toMatch('minimaal 12 tekens');
    expect(getPasswordViolation('x'.repeat(12))).toBeNull();
  });
});
