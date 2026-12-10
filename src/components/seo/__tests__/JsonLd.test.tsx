import { render } from '@/__mocks__/test-utils';

import { JsonLd, serializeJsonLd } from '@/components/seo/JsonLd';

const payload = '</script><img src=x onerror=alert(1)>';

describe('serializeJsonLd', () => {
  it('escapes <, >, & and the U+2028/U+2029 separators', () => {
    const output = serializeJsonLd({ a: '<>&  ' });
    expect(output).toBe('{"a":"\\u003c\\u003e\\u0026\\u2028\\u2029"}');
  });

  it('round-trips through JSON.parse', () => {
    const data = {
      '@type': 'NewsArticle',
      headline: `${payload} & meer regel`,
      list: [{ name: '<b>' }],
    };
    expect(JSON.parse(serializeJsonLd(data))).toEqual(data);
  });
});

describe('JsonLd', () => {
  it('cannot be broken out of by a headline containing </script>', () => {
    const data = { '@type': 'NewsArticle', headline: payload };
    const { container } = render(<JsonLd data={data} />);

    const scripts = container.querySelectorAll('script');
    expect(scripts).toHaveLength(1);
    expect(container.querySelector('img')).toBeNull();

    const html = container.innerHTML;
    // Only the element's own closing tag.
    expect(html.match(/<\/script/gi)).toHaveLength(1);
    expect(html).not.toContain('<img');

    const script = scripts[0]!;
    expect(script).toHaveAttribute('type', 'application/ld+json');
    expect(JSON.parse(script.textContent ?? '')).toEqual(data);
  });
});
