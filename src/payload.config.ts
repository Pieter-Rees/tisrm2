import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { sqliteAdapter } from '@payloadcms/db-sqlite';
import { nl } from '@payloadcms/translations/languages/nl';
import { buildConfig } from 'payload';
import sharp from 'sharp';

import { migrations } from './migrations';
import { isCronRequestAuthorized } from './payload/jobs';
import { Afbeeldingen } from './payload/collections/Afbeeldingen';
import { Bijlagen } from './payload/collections/Bijlagen';
import { Categorieen } from './payload/collections/Categorieen';
import { Gebruikers } from './payload/collections/Gebruikers';
import { Nieuws } from './payload/collections/Nieuws';
import { newsEditor } from './payload/editor';
import { NEWS_ATTACHMENT_MAX_BYTES } from './lib/upload-validation';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === 'production';

/**
 * Next inlines `process.env.NEXT_PUBLIC_*` at build time. Reading through an
 * alias keeps this a runtime value, so the Docker image can set it.
 * Production default is the live site; locally the dev server.
 */
const runtimeEnv = process.env;
const serverURL =
  runtimeEnv['NEXT_PUBLIC_SERVER_URL'] ||
  (isProduction ? 'https://tisrm.nl' : 'http://localhost:3011');

const trustedOrigins = isProduction
  ? [serverURL]
  : [serverURL, 'http://localhost:3000', 'http://localhost:3011'];

const databaseURL =
  process.env['DATABASE_URL'] ||
  (isProduction ? 'file:/data/payload.db' : 'file:./data/payload.db');

export default buildConfig({
  serverURL,
  // Empty secret only happens at build time; src/instrumentation.ts refuses to
  // start a production server without PAYLOAD_SECRET.
  secret: process.env['PAYLOAD_SECRET'] || '',
  csrf: trustedOrigins,
  telemetry: false,
  admin: {
    user: Gebruikers.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' - TIS Risk Managers',
    },
    dateFormat: 'd MMMM yyyy HH:mm',
  },
  collections: [Nieuws, Categorieen, Afbeeldingen, Bijlagen, Gebruikers],
  editor: newsEditor,
  i18n: {
    supportedLanguages: { nl },
    fallbackLanguage: 'nl',
  },
  graphQL: { disable: true },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteAdapter({
    client: { url: databaseURL },
    wal: true,
    busyTimeout: 5000,
    // Schema changes in production only come from committed migrations.
    push: !isProduction,
    prodMigrations: migrations,
  }),
  upload: {
    limits: { fileSize: NEWS_ATTACHMENT_MAX_BYTES },
  },
  jobs: {
    // No autoRun: a job run outside a request cannot revalidate the cache.
    // src/instrumentation.ts calls /api/payload-jobs/run with CRON_SECRET.
    access: {
      run: ({ req }) => isCronRequestAuthorized(req.headers, process.env['CRON_SECRET']),
    },
  },
  sharp,
});
