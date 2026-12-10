import { makeSlugHook } from '../slug';

/* eslint-disable @typescript-eslint/no-explicit-any */
const run = (
  taken: string[],
  args: { data?: any; operation: 'create' | 'update'; originalDoc?: any },
) => {
  const count = jest.fn(async ({ where }: any) => {
    const clause = where.slug ? where : where.and[0];
    const ownId = where.and?.[1]?.id?.not_equals;
    const candidate = clause.slug.equals;
    // taken entries are "slug" or "slug@id"
    const hit = taken.some(t => {
      const [s, id] = t.split('@');
      return s === candidate && (ownId === undefined || String(id) !== String(ownId));
    });
    return { totalDocs: hit ? 1 : 0 };
  });
  const req = { payload: { count } };
  const hook = makeSlugHook('nieuws' as any, 'title');
  return { count, result: hook({ ...args, req } as any) as Promise<any> };
};

describe('makeSlugHook', () => {
  it('generates a slug from the title on create', async () => {
    const { result } = run([], { operation: 'create', data: { title: 'Nieuwe regels' } });
    expect((await result).slug).toBe('nieuwe-regels');
  });

  it('normalises a typed slug', async () => {
    const { result } = run([], {
      operation: 'create',
      data: { title: 'x', slug: ' Mijn Slug! ' },
    });
    expect((await result).slug).toBe('mijn-slug');
  });

  it('adds -2 and -3 when taken', async () => {
    const { result } = run(['nieuws', 'nieuws-2'], {
      operation: 'create',
      data: { title: 'Nieuws' },
    });
    expect((await result).slug).toBe('nieuws-3');
  });

  it('does not count the document itself on update', async () => {
    const { result } = run(['nieuws@7'], {
      operation: 'update',
      originalDoc: { id: 7, title: 'Nieuws', slug: 'nieuws' },
      data: { slug: 'nieuws' },
    });
    expect((await result).slug).toBe('nieuws');
  });

  it('keeps the stored slug when the request carries none (auteur after first publish)', async () => {
    const data = { title: 'Gewijzigde titel' };
    const { result, count } = run([], {
      operation: 'update',
      originalDoc: { id: 1, title: 'Oud', slug: 'oud' },
      data,
    });
    expect((await result).slug).toBeUndefined();
    expect(count).not.toHaveBeenCalled();
  });

  it('leaves data alone when no slug can be derived', async () => {
    const { result } = run([], { operation: 'create', data: { title: '!!!' } });
    expect((await result).slug).toBeUndefined();
  });

  it('returns undefined data untouched', async () => {
    const { result } = run([], { operation: 'create' });
    expect(await result).toBeUndefined();
  });
});
