jest.mock('payload', () => ({
  APIError: class APIError extends Error {
    status: number;
    constructor(message: string, status = 500) {
      super(message);
      this.status = status;
    }
  },
}));

import { nieuwsBeforeChange, rememberDraftSave } from '../nieuws';

/* eslint-disable @typescript-eslint/no-explicit-any */
const auteur = { id: 1, role: 'auteur' };
const redacteur = { id: 2, role: 'eindredacteur' };

/** `mainStatus`: status of the main (live) document; defaults to the original's. */
const change = (o: {
  user?: any;
  operation: 'create' | 'update';
  data: any;
  originalDoc?: any;
  draft?: boolean;
  mainStatus?: string;
}) => {
  const findByID = jest.fn(async () => ({
    _status: o.mainStatus ?? o.originalDoc?._status,
  }));
  const result = (nieuwsBeforeChange as any)({
    data: o.data,
    operation: o.operation,
    originalDoc: o.originalDoc,
    req: {
      user: o.user,
      context: { nieuwsIsDraftSave: o.draft ?? false },
      payload: { findByID },
    },
  });
  return Object.assign(result as Promise<any>, { findByID });
};

describe('rememberDraftSave', () => {
  it('stores the draft flag on the request context', () => {
    const req = { context: {} as Record<string, unknown> };
    (rememberDraftSave as any)({ args: { draft: true }, operation: 'update', req });
    expect(req.context['nieuwsIsDraftSave']).toBe(true);
    (rememberDraftSave as any)({ args: {}, operation: 'create', req });
    expect(req.context['nieuwsIsDraftSave']).toBe(false);
  });

  it('treats restoreVersion with draft as a draft save', async () => {
    const req = { context: {} as Record<string, unknown> };
    (rememberDraftSave as any)({ args: { draft: true }, operation: 'restoreVersion', req });
    expect(req.context['nieuwsIsDraftSave']).toBe(true);
  });

  it('ignores other operations', () => {
    const req = { context: {} as Record<string, unknown> };
    (rememberDraftSave as any)({ args: { draft: true }, operation: 'read', req });
    expect(req.context).toEqual({});
  });
});

describe('nieuwsBeforeChange', () => {
  it('refuses an auteur non-draft save on a live post (unpublish / live edit)', async () => {
    await expect(
      change({
        user: auteur,
        operation: 'update',
        data: { _status: 'draft' },
        originalDoc: { id: 5, _status: 'published' },
      }),
    ).rejects.toThrow(/eindredacteur/);
  });

  it('refuses an auteur non-draft save when only the main document is live', async () => {
    // A newer draft exists, so originalDoc (latest version) is a draft.
    const pending = change({
      user: auteur,
      operation: 'update',
      data: { _status: 'draft', title: 'Overschreven' },
      originalDoc: { id: 5, _status: 'draft', everPublished: true },
      mainStatus: 'published',
    });
    await expect(pending).rejects.toMatchObject({ status: 403 });
    expect(pending.findByID).toHaveBeenCalledWith(
      expect.objectContaining({ collection: 'nieuws', id: 5, draft: false, overrideAccess: true }),
    );
  });

  it('allows an auteur non-draft save on a post that is not live', async () => {
    await expect(
      change({
        user: auteur,
        operation: 'update',
        data: { _status: 'draft' },
        originalDoc: { id: 5, _status: 'draft' },
        mainStatus: 'draft',
      }),
    ).resolves.toBeDefined();
  });

  it('allows an auteur draft save on a live post without looking up the main document', async () => {
    const pending = change({
      user: auteur,
      operation: 'update',
      data: { _status: 'draft' },
      originalDoc: { id: 5, _status: 'published', everPublished: true },
      draft: true,
    });
    await expect(pending).resolves.toBeDefined();
    expect(pending.findByID).not.toHaveBeenCalled();
  });

  it('allows an eindredacteur to unpublish', async () => {
    await expect(
      change({
        user: redacteur,
        operation: 'update',
        data: { _status: 'draft' },
        originalDoc: { id: 5, _status: 'published' },
      }),
    ).resolves.toBeDefined();
  });

  it('refuses an auteur update that would publish', async () => {
    await expect(
      change({
        user: auteur,
        operation: 'update',
        data: { _status: 'published' },
        originalDoc: { id: 5, _status: 'draft' },
        mainStatus: 'draft',
      }),
    ).rejects.toMatchObject({ status: 403 });
  });

  it('saves an auteur duplicate of a live post (draft=false) as draft', async () => {
    // Duplicate: no _status in the request, the source post is published.
    const data: any = { title: 'Kopie van een bericht' };
    await change({
      user: auteur,
      operation: 'create',
      data,
      originalDoc: { _status: 'published', everPublished: true, publishedAt: '2020-01-01' },
    });
    expect(data._status).toBe('draft');
    expect(data.everPublished).toBe(false);
    expect(data.publishedAt).toBeUndefined();
  });

  it('saves an auteur create that asks to publish as draft', async () => {
    const data: any = { _status: 'published' };
    await change({ user: auteur, operation: 'create', data });
    expect(data._status).toBe('draft');
  });

  it('lets an eindredacteur duplicate a live post as published', async () => {
    const data: any = {};
    await change({ user: redacteur, operation: 'create', data, originalDoc: { _status: 'published' } });
    expect(data._status).toBeUndefined();
  });

  it('does not restrict saves without a user (seed scripts)', async () => {
    const data: any = { _status: 'published' };
    await change({ operation: 'create', data });
    expect(data._status).toBe('published');
  });

  it('sets publishedAt and everPublished on first publish', async () => {
    const data: any = { _status: 'published' };
    await change({ user: redacteur, operation: 'update', data, originalDoc: { _status: 'draft' } });
    expect(typeof data.publishedAt).toBe('string');
    expect(Number.isNaN(Date.parse(data.publishedAt))).toBe(false);
    expect(data.everPublished).toBe(true);
  });

  it('keeps an explicit publishedAt (scheduling)', async () => {
    const data: any = { _status: 'published', publishedAt: '2030-01-01T00:00:00.000Z' };
    await change({ user: redacteur, operation: 'create', data });
    expect(data.publishedAt).toBe('2030-01-01T00:00:00.000Z');
  });

  it('reuses the previous publishedAt on republish', async () => {
    const data: any = { _status: 'published' };
    await change({
      user: redacteur,
      operation: 'update',
      data,
      originalDoc: { _status: 'draft', publishedAt: '2020-05-05T00:00:00.000Z', everPublished: true },
    });
    expect(data.publishedAt).toBe('2020-05-05T00:00:00.000Z');
  });

  it('does not set publishedAt for drafts and leaves everPublished false', async () => {
    const data: any = { _status: 'draft' };
    await change({ user: auteur, operation: 'create', data, draft: true });
    expect(data.publishedAt).toBeUndefined();
    expect(data.everPublished).toBe(false);
  });

  it('keeps everPublished true after unpublishing', async () => {
    const data: any = { _status: 'draft' };
    await change({
      user: redacteur,
      operation: 'update',
      data,
      originalDoc: { _status: 'published', everPublished: true },
    });
    expect(data.everPublished).toBe(true);
  });

  it('stamps createdBy on create and preserves it on update', async () => {
    const created: any = { _status: 'draft' };
    await change({ user: auteur, operation: 'create', data: created, draft: true });
    expect(created.createdBy).toBe(1);

    const updated: any = { _status: 'draft', createdBy: 99 };
    await change({
      user: redacteur,
      operation: 'update',
      data: updated,
      originalDoc: { _status: 'draft', createdBy: 1 },
    });
    expect(updated.createdBy).toBe(1);
  });
});
