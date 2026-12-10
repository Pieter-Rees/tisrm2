jest.mock('payload', () => ({
  APIError: class APIError extends Error {
    status: number;
    constructor(message: string, status = 500) {
      super(message);
      this.status = status;
    }
  },
}));

import { gebruikerBeforeChange, gebruikerBeforeDelete } from '../gebruikers';

/* eslint-disable @typescript-eslint/no-explicit-any */
const makeReq = (opts: { user?: any; total?: number; beheerders?: number; doc?: any }) => ({
  user: opts.user,
  payload: {
    count: jest.fn(async ({ where }: any) => ({
      totalDocs: where ? (opts.beheerders ?? 0) : (opts.total ?? 0),
    })),
    findByID: jest.fn(async () => opts.doc),
  },
});

describe('gebruikerBeforeChange', () => {
  it('makes the first account beheerder', async () => {
    const data: any = { role: 'auteur' };
    await (gebruikerBeforeChange as any)({
      data,
      operation: 'create',
      req: makeReq({ total: 0 }),
    });
    expect(data.role).toBe('beheerder');
  });

  it('leaves later accounts alone', async () => {
    const data: any = { role: 'auteur' };
    await (gebruikerBeforeChange as any)({
      data,
      operation: 'create',
      req: makeReq({ total: 3 }),
    });
    expect(data.role).toBe('auteur');
  });

  it('refuses changing your own role', async () => {
    await expect(
      (gebruikerBeforeChange as any)({
        data: { role: 'auteur' },
        operation: 'update',
        originalDoc: { id: 3, role: 'beheerder' },
        req: makeReq({ user: { id: 3, role: 'beheerder' }, beheerders: 2 }),
      }),
    ).rejects.toThrow('U kunt uw eigen rol niet wijzigen.');
  });

  it('refuses demoting the last beheerder', async () => {
    await expect(
      (gebruikerBeforeChange as any)({
        data: { role: 'auteur' },
        operation: 'update',
        originalDoc: { id: 4, role: 'beheerder' },
        req: makeReq({ user: { id: 3, role: 'beheerder' }, beheerders: 1 }),
      }),
    ).rejects.toThrow(/minimaal één beheerder/);
  });

  it('allows a beheerder to change another role', async () => {
    const data: any = { role: 'eindredacteur' };
    await expect(
      (gebruikerBeforeChange as any)({
        data,
        operation: 'update',
        originalDoc: { id: 4, role: 'auteur' },
        req: makeReq({ user: { id: 3, role: 'beheerder' } }),
      }),
    ).resolves.toBe(data);
  });

  it('ignores updates without a role change', async () => {
    const req = makeReq({ user: { id: 3, role: 'auteur' } });
    await (gebruikerBeforeChange as any)({
      data: { name: 'x' },
      operation: 'update',
      originalDoc: { id: 3, role: 'auteur' },
      req,
    });
    expect(req.payload.count).not.toHaveBeenCalled();
  });
});

describe('gebruikerBeforeDelete', () => {
  it('refuses deleting the last beheerder', async () => {
    await expect(
      (gebruikerBeforeDelete as any)({
        id: 1,
        req: makeReq({ doc: { id: 1, role: 'beheerder' }, beheerders: 1 }),
      }),
    ).rejects.toThrow(/minimaal één beheerder/);
  });

  it('allows deleting a beheerder when others remain, and other roles', async () => {
    await expect(
      (gebruikerBeforeDelete as any)({
        id: 1,
        req: makeReq({ doc: { id: 1, role: 'beheerder' }, beheerders: 2 }),
      }),
    ).resolves.toBeUndefined();
    await expect(
      (gebruikerBeforeDelete as any)({
        id: 2,
        req: makeReq({ doc: { id: 2, role: 'auteur' }, beheerders: 1 }),
      }),
    ).resolves.toBeUndefined();
  });
});
