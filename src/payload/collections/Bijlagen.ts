import path from 'node:path';

import type { CollectionConfig } from 'payload';

import {
  NEWS_ATTACHMENT_MIME_TYPES,
  validateNewsAttachmentUpload,
} from '@/lib/upload-validation';

import { anyone, eindredacteurOrUp, loggedIn } from '../access/roles';
import { textLength } from '../fields/validation';
import { checkUpload, preventMediaDeleteWhenUsed } from '../hooks/guards';
import { revalidateMediaAfterChange } from '../hooks/revalidate';
import { addNoSniffHeader, getMediaDir, UPLOAD_HELP_TEXT } from '../uploads';

export const Bijlagen: CollectionConfig = {
  slug: 'bijlagen',
  typescript: { interface: 'Bijlage' },
  labels: { singular: 'Bijlage', plural: 'Bijlagen' },
  admin: {
    useAsTitle: 'title',
    group: 'Nieuws',
    description: `${UPLOAD_HELP_TEXT} Alleen PDF, maximaal 10 MB.`,
  },
  access: {
    read: anyone,
    create: loggedIn,
    update: loggedIn,
    delete: eindredacteurOrUp,
  },
  upload: {
    staticDir: path.join(getMediaDir(), 'bijlagen'),
    mimeTypes: NEWS_ATTACHMENT_MIME_TYPES,
    pasteURL: false,
    focalPoint: false,
    crop: false,
    modifyResponseHeaders: addNoSniffHeader,
  },
  hooks: {
    beforeOperation: [checkUpload(validateNewsAttachmentUpload)],
    beforeDelete: [preventMediaDeleteWhenUsed('attachments')],
    afterChange: [revalidateMediaAfterChange],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Titel',
      required: true,
      validate: textLength(3, 100),
      admin: { description: 'Wordt op de website getoond als linktekst.' },
    },
  ],
};
