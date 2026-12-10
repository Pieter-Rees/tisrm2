import type { CollectionConfig } from 'payload';

import { anyone, eindredacteurOrUp } from '../access/roles';
import { textLength } from '../fields/validation';
import { preventCategorieDeleteWhenUsed } from '../hooks/guards';
import {
  revalidateCategorieAfterChange,
  revalidateCategorieAfterDelete,
} from '../hooks/revalidate';
import { makeSlugHook } from '../hooks/slug';

export const Categorieen: CollectionConfig = {
  slug: 'categorieen',
  typescript: { interface: 'Categorie' },
  labels: { singular: 'Categorie', plural: 'Categorieën' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug'],
    group: 'Nieuws',
  },
  access: {
    read: anyone,
    create: eindredacteurOrUp,
    update: eindredacteurOrUp,
    delete: eindredacteurOrUp,
  },
  hooks: {
    beforeValidate: [makeSlugHook('categorieen', 'name')],
    beforeDelete: [preventCategorieDeleteWhenUsed],
    afterChange: [revalidateCategorieAfterChange],
    afterDelete: [revalidateCategorieAfterDelete],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Naam',
      required: true,
      unique: true,
      validate: textLength(2, 40),
    },
    {
      name: 'slug',
      type: 'text',
      label: 'Slug',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Wordt automatisch gemaakt uit de naam. Gebruikt in /nieuws?categorie=…',
      },
    },
  ],
};
