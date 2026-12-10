import fs from 'node:fs/promises';

import {
  APIError,
  type CollectionBeforeDeleteHook,
  type CollectionBeforeOperationHook,
  type Where,
} from 'payload';

import { toSafeUploadFileName, UPLOAD_SNIFF_BYTES } from '@/lib/upload-validation';

const refuse = (message: string, status = 400): never => {
  throw new APIError(message, status, null, true);
};

/** Counts posts that use a document, in the live doc and in the latest draft. */
async function countNieuwsUsing(
  req: Parameters<CollectionBeforeDeleteHook>[0]['req'],
  field: 'category' | 'leadPhoto' | 'attachments',
  id: number | string,
): Promise<number> {
  const docs = await req.payload.count({
    collection: 'nieuws',
    where: { [field]: { equals: id } } as Where,
    req,
  });
  const drafts = await req.payload.countVersions({
    collection: 'nieuws',
    where: {
      and: [{ latest: { equals: true } }, { [`version.${field}`]: { equals: id } }],
    } as Where,
    req,
  });
  return Math.max(docs.totalDocs, drafts.totalDocs);
}

export const preventCategorieDeleteWhenUsed: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const count = await countNieuwsUsing(req, 'category', id);
  if (count > 0) {
    refuse(`Deze categorie wordt nog gebruikt door ${count} bericht(en).`);
  }
};

export const preventMediaDeleteWhenUsed =
  (field: 'leadPhoto' | 'attachments'): CollectionBeforeDeleteHook =>
  async ({ id, req }) => {
    const count = await countNieuwsUsing(req, field, id);
    if (count > 0) {
      refuse(
        `Dit bestand wordt nog gebruikt door ${count} bericht(en). Haal het daar eerst weg.`,
      );
    }
  };

async function readHead(file: { data?: Buffer; tempFilePath?: string }): Promise<Uint8Array> {
  if (file.data && file.data.length > 0) {
    return file.data.subarray(0, UPLOAD_SNIFF_BYTES);
  }
  if (file.tempFilePath) {
    const handle = await fs.open(file.tempFilePath, 'r');
    try {
      const buffer = Buffer.alloc(UPLOAD_SNIFF_BYTES);
      const { bytesRead } = await handle.read(buffer, 0, UPLOAD_SNIFF_BYTES, 0);
      return buffer.subarray(0, bytesRead);
    } finally {
      await handle.close();
    }
  }
  return new Uint8Array();
}

/**
 * Checks size and content of an uploaded file before Payload stores it, so
 * the editor gets one clear Dutch message, and gives the file a safe name.
 * Payload's own type check (mimeTypes, PDF structure) still runs afterwards.
 */
export const checkUpload =
  (
    validate: (input: { head: Uint8Array; size: number }) => true | string,
  ): CollectionBeforeOperationHook =>
  async ({ args, operation, req }) => {
    if (operation !== 'create' && operation !== 'update') return args;
    const file = req.file;
    if (!file) return args;

    const result = validate({ head: await readHead(file), size: file.size });
    if (result !== true) refuse(result);

    file.name = toSafeUploadFileName(file.name);
    return args;
  };
