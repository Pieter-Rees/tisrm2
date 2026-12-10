jest.mock('payload', () => ({
  APIError: class APIError extends Error {
    status: number;
    constructor(message: string, status = 500) {
      super(message);
      this.status = status;
    }
  },
}));

import {
  checkUpload,
  preventCategorieDeleteWhenUsed,
  preventMediaDeleteWhenUsed,
} from '../guards';

/* eslint-disable @typescript-eslint/no-explicit-any */
const req = (docs: number, versions: number) => ({
  payload: {
    count: jest.fn(async () => ({ totalDocs: docs })),
    countVersions: jest.fn(async () => ({ totalDocs: versions })),
  },
});

describe('delete guards', () => {
  it('refuses deleting a category in use, with the count', async () => {
    await expect(
      (preventCategorieDeleteWhenUsed as any)({ id: 1, req: req(3, 0) }),
    ).rejects.toThrow('Deze categorie wordt nog gebruikt door 3 bericht(en).');
  });

  it('counts the latest draft versions too (takes the larger number)', async () => {
    await expect(
      (preventCategorieDeleteWhenUsed as any)({ id: 1, req: req(1, 4) }),
    ).rejects.toThrow('door 4 bericht(en)');
  });

  it('allows deleting an unused category', async () => {
    await expect(
      (preventCategorieDeleteWhenUsed as any)({ id: 1, req: req(0, 0) }),
    ).resolves.toBeUndefined();
  });

  it('refuses deleting media in use and queries the right field', async () => {
    const r = req(2, 0);
    await expect(
      (preventMediaDeleteWhenUsed('leadPhoto') as any)({ id: 5, req: r }),
    ).rejects.toThrow(/gebruikt door 2 bericht\(en\)\. Haal het daar eerst weg\./);
    expect(r.payload.count).toHaveBeenCalledWith(
      expect.objectContaining({ where: { leadPhoto: { equals: 5 } } }),
    );
  });

  it('allows deleting unused media', async () => {
    await expect(
      (preventMediaDeleteWhenUsed('attachments') as any)({ id: 5, req: req(0, 0) }),
    ).resolves.toBeUndefined();
  });
});

describe('checkUpload', () => {
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  const validate = (({ head }: { head: Uint8Array }) =>
    head[0] === 0x89 ? true : 'Ongeldig bestand.') as any;

  it('passes valid files and sanitises the file name', async () => {
    const file = { name: 'Foto Één.PNG', size: 10, data: png };
    await (checkUpload(validate) as any)({ args: {}, operation: 'create', req: { file } });
    expect(file.name).toBe('foto-een.png');
  });

  it('refuses invalid content with the validator message', async () => {
    const file = { name: 'x.png', size: 10, data: Buffer.from('MZ\x90\x00 not an image') };
    await expect(
      (checkUpload(validate) as any)({ args: {}, operation: 'create', req: { file } }),
    ).rejects.toThrow('Ongeldig bestand.');
  });

  it('skips reads and requests without a file', async () => {
    const args = {};
    expect(await (checkUpload(validate) as any)({ args, operation: 'read', req: {} })).toBe(args);
    expect(
      await (checkUpload(validate) as any)({ args, operation: 'create', req: {} }),
    ).toBe(args);
  });

  it('gives the validator an empty head when there is no data', async () => {
    const spy = jest.fn(() => 'leeg');
    await expect(
      (checkUpload(spy) as any)({
        args: {},
        operation: 'update',
        req: { file: { name: 'a.pdf', size: 0 } },
      }),
    ).rejects.toThrow('leeg');
    expect(spy).toHaveBeenCalledWith({ head: new Uint8Array(), size: 0 });
  });
});
