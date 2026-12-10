import path from 'node:path';

/**
 * Root folder for uploaded files. In production it lives on the /data
 * volume next to the database; locally under ./data.
 */
export function getMediaDir(): string {
  if (process.env['MEDIA_DIR']) return path.resolve(process.env['MEDIA_DIR']);
  return process.env.NODE_ENV === 'production'
    ? '/data/media'
    : path.resolve(process.cwd(), 'data', 'media');
}

/** Uploaded files are user content: browsers must not guess another type. */
export const addNoSniffHeader = ({ headers }: { headers: Headers }): Headers => {
  headers.set('X-Content-Type-Options', 'nosniff');
  return headers;
};

export const UPLOAD_HELP_TEXT =
  'Bestanden zijn openbaar via hun link zodra ze zijn geüpload. Upload geen vertrouwelijke stukken.';
