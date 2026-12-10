import { revalidatePath, revalidateTag } from 'next/cache';

import {
  expireTags,
  getNewsTags,
  revalidateCategorieAfterChange,
  revalidateCategorieAfterDelete,
  revalidateMediaAfterChange,
  revalidateNieuwsAfterChange,
  revalidateNieuwsAfterDelete,
} from '../revalidate';

jest.mock('next/cache', () => ({
  revalidateTag: jest.fn(),
  revalidatePath: jest.fn(),
}));

/* eslint-disable @typescript-eslint/no-explicit-any */
const mkReq = (context: Record<string, unknown> = {}) => ({
  context,
  payload: { logger: { error: jest.fn() } },
});
const tagsCalled = () => (revalidateTag as jest.Mock).mock.calls.map(c => c[0]);

beforeEach(() => jest.clearAllMocks());

describe('getNewsTags', () => {
  it('lists, post and old slug on rename', () => {
    expect(getNewsTags({ slug: 'nieuw' }, { slug: 'oud' })).toEqual([
      'nieuws',
      'nieuws:nieuw',
      'nieuws:oud',
    ]);
  });
  it('omits the old slug when unchanged', () => {
    expect(getNewsTags({ slug: 'a' }, { slug: 'a' })).toEqual(['nieuws', 'nieuws:a']);
  });
});

describe('revalidate hooks', () => {
  it('expires tags immediately and the sitemap on change', () => {
    (revalidateNieuwsAfterChange as any)({
      doc: { slug: 'a' },
      previousDoc: { slug: 'a' },
      req: mkReq(),
    });
    expect(revalidateTag).toHaveBeenCalledWith('nieuws', { expire: 0 });
    expect(revalidateTag).toHaveBeenCalledWith('nieuws:a', { expire: 0 });
    expect(revalidatePath).toHaveBeenCalledWith('/sitemap.xml');
  });

  it('revalidates the old slug on rename', () => {
    (revalidateNieuwsAfterChange as any)({
      doc: { slug: 'nieuw' },
      previousDoc: { slug: 'oud' },
      req: mkReq(),
    });
    expect(tagsCalled()).toEqual(['nieuws', 'nieuws:nieuw', 'nieuws:oud']);
  });

  it('revalidates on delete and returns the doc', () => {
    const doc = { slug: 'weg' };
    expect((revalidateNieuwsAfterDelete as any)({ doc, req: mkReq() })).toBe(doc);
    expect(tagsCalled()).toEqual(['nieuws', 'nieuws:weg']);
  });

  it('category change and delete expire categories and the list', () => {
    (revalidateCategorieAfterChange as any)({ doc: {}, req: mkReq() });
    (revalidateCategorieAfterDelete as any)({ doc: {}, req: mkReq() });
    expect(tagsCalled()).toEqual(['categorieen', 'nieuws', 'categorieen', 'nieuws']);
  });

  it('media: only updates expire the list', () => {
    (revalidateMediaAfterChange as any)({ doc: {}, operation: 'create', req: mkReq() });
    expect(revalidateTag).not.toHaveBeenCalled();
    (revalidateMediaAfterChange as any)({ doc: {}, operation: 'update', req: mkReq() });
    expect(tagsCalled()).toEqual(['nieuws']);
  });

  it('is skipped when req.context.disableRevalidate is set', () => {
    (revalidateNieuwsAfterChange as any)({
      doc: { slug: 'a' },
      req: mkReq({ disableRevalidate: true }),
    });
    expect(revalidateTag).not.toHaveBeenCalled();
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it('catches and logs errors instead of throwing', () => {
    (revalidateTag as jest.Mock).mockImplementationOnce(() => {
      throw new Error('boom');
    });
    const req = mkReq();
    expect(() => expireTags(req as any, ['nieuws'])).not.toThrow();
    expect(req.payload.logger.error).toHaveBeenCalledWith(
      expect.objectContaining({ err: expect.any(Error) }),
    );
  });

  it('deduplicates tags', () => {
    expireTags(mkReq() as any, ['a', 'a', 'b']);
    expect(tagsCalled()).toEqual(['a', 'b']);
  });
});
