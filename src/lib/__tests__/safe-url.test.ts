import { getSafeHref, isSafeHref } from '@/lib/safe-url';

describe('isSafeHref / getSafeHref', () => {
  it.each([
    'https://example.com/a',
    'http://example.com/pad?x=1#a',
    'HTTPS://example.com',
    'mailto:info@tisrm.nl',
    'tel:+31206368191',
    '/nieuws/artikel',
    '/nieuws?categorie=verzekeringen',
    '/',
    '#kosten',
  ])('allows %s', url => {
    expect(isSafeHref(url)).toBe(true);
    expect(getSafeHref(url)).toBe(url);
  });

  it.each([
    'javascript:alert(1)',
    'JAVASCRIPT:alert(1)',
    ' JaVaScRiPt:alert(1)',
    'java\tscript:alert(1)',
    'java\nscript:alert(1)',
    'java\u0000script:alert(1)',
    'java​script:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    ' DaTa:text/html;base64,AAAA',
    'vbscript:msgbox(1)',
    'file:///etc/passwd',
    'ftp://example.com',
    '//evil.com',
    '/\\evil.com',
    '  /nieuws  ',
    '/nieuws\n',
    'https://exa mple.com',
    'https://example.com ',
    'https://',
    'mailto:',
    '#',
    '?pagina=2',
    'example.com',
    'not a url',
    '',
    '   ',
  ])('rejects %j', url => {
    expect(isSafeHref(url)).toBe(false);
    expect(getSafeHref(url)).toBeNull();
  });

  it.each([undefined, null, 42, {}, ['/a'], true])(
    'rejects non-string %p',
    value => {
      expect(isSafeHref(value)).toBe(false);
      expect(getSafeHref(value)).toBeNull();
    },
  );
});
