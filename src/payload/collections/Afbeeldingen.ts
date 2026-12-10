import path from 'node:path';

import type { CollectionConfig } from 'payload';

import {
  NEWS_IMAGE_MIME_TYPES,
  validateNewsImageUpload,
} from '@/lib/upload-validation';

import { anyone, eindredacteurOrUp, loggedIn } from '../access/roles';
import { textLength } from '../fields/validation';
import { checkUpload, preventMediaDeleteWhenUsed } from '../hooks/guards';
import { revalidateMediaAfterChange } from '../hooks/revalidate';
import { addNoSniffHeader, getMediaDir, UPLOAD_HELP_TEXT } from '../uploads';

export const Afbeeldingen: CollectionConfig = {
  slug: 'afbeeldingen',
  typescript: { interface: 'Afbeelding' },
  labels: { singular: 'Afbeelding', plural: 'Afbeeldingen' },
  admin: {
    useAsTitle: 'alt',
    group: 'Nieuws',
    description: `${UPLOAD_HELP_TEXT} JPG, PNG of WebP, maximaal 5 MB.`,
  },
  access: {
    read: anyone,
    create: loggedIn,
    update: loggedIn,
    delete: eindredacteurOrUp,
  },
  upload: {
    staticDir: path.join(getMediaDir(), 'afbeeldingen'),
    mimeTypes: NEWS_IMAGE_MIME_TYPES,
    pasteURL: false,
    focalPoint: false,
    crop: false,
    modifyResponseHeaders: addNoSniffHeader,
  },
  hooks: {
    beforeOperation: [checkUpload(validateNewsImageUpload)],
    beforeDelete: [preventMediaDeleteWhenUsed('leadPhoto')],
    afterChange: [revalidateMediaAfterChange],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Alternatieve tekst',
      required: true,
      validate: textLength(5, 150),
      admin: {
        description: 'Beschrijf wat er op de foto staat, voor wie de foto niet kan zien.',
      },
    },
  ],
};
