import robots from '../robots';

describe('robots', () => {
  const result = robots();
  const rules = result.rules as Array<{
    userAgent: string;
    allow: string;
    disallow: string[];
  }>;

  it('has a wildcard group and named crawler groups', () => {
    const agents = rules.map(r => r.userAgent);
    expect(agents).toContain('*');
    expect(agents.length).toBeGreaterThan(1);
  });

  it('every user-agent group disallows /admin and /api', () => {
    for (const rule of rules) {
      expect(rule.disallow).toEqual(expect.arrayContaining(['/admin', '/api']));
    }
  });

  it('points to the sitemap', () => {
    expect(result.sitemap).toBe('https://tisrm.nl/sitemap.xml');
  });
});
