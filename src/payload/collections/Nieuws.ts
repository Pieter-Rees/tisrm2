import type { CollectionConfig } from 'payload';

import {
  canCreateNieuws,
  canDeleteNieuws,
  canReadNieuws,
  canUpdateNieuws,
  canUpdateSlug,
} from '../access/nieuws';
import { eindredacteurOrUpField, loggedInField } from '../access/roles';
import { newsEditor } from '../editor';
import { optionalTextLength, textLength } from '../fields/validation';
import { nieuwsBeforeChange, rememberDraftSave } from '../hooks/nieuws';
import {
  revalidateNieuwsAfterChange,
  revalidateNieuwsAfterDelete,
} from '../hooks/revalidate';
import { makeSlugHook } from '../hooks/slug';

const noOne = () => false;

export const Nieuws: CollectionConfig = {
  slug: 'nieuws',
  typescript: { interface: 'NieuwsBericht' },
  labels: { singular: 'Nieuwsbericht', plural: 'Nieuwsberichten' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', '_status', 'publishedAt', 'readyForReview'],
    group: 'Nieuws',
    listSearchableFields: ['title', 'summary'],
  },
  versions: {
    maxPerDoc: 50,
    drafts: {
      schedulePublish: true,
    },
  },
  access: {
    read: canReadNieuws,
    create: canCreateNieuws,
    update: canUpdateNieuws,
    delete: canDeleteNieuws,
  },
  hooks: {
    beforeOperation: [rememberDraftSave],
    beforeValidate: [makeSlugHook('nieuws', 'title')],
    beforeChange: [nieuwsBeforeChange],
    afterChange: [revalidateNieuwsAfterChange],
    afterDelete: [revalidateNieuwsAfterDelete],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Titel',
      required: true,
      validate: textLength(10, 120),
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categorieen',
      label: 'Categorie',
      required: true,
    },
    {
      name: 'summary',
      type: 'textarea',
      label: 'Samenvatting',
      required: true,
      validate: textLength(50, 200),
      admin: {
        description: 'Staat op de overzichtspagina en in zoekmachines als er geen metabeschrijving is.',
      },
    },
    {
      name: 'leadPhoto',
      type: 'upload',
      relationTo: 'afbeeldingen',
      label: 'Hoofdfoto',
    },
    {
      name: 'body',
      type: 'richText',
      label: 'Tekst',
      required: true,
      editor: newsEditor,
    },
    {
      name: 'attachments',
      type: 'relationship',
      relationTo: 'bijlagen',
      hasMany: true,
      maxRows: 10,
      label: 'Bijlagen (PDF)',
    },
    {
      type: 'collapsible',
      label: 'Zoekmachines',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'metaTitle',
          type: 'text',
          label: 'Metatitel',
          maxLength: 60,
          admin: { description: 'Maximaal 60 tekens. Leeg: de titel wordt gebruikt.' },
        },
        {
          name: 'metaDescription',
          type: 'textarea',
          label: 'Metabeschrijving',
          validate: optionalTextLength(70, 160),
          admin: {
            description: '70 tot 160 tekens. Leeg: de samenvatting wordt gebruikt.',
          },
        },
      ],
    },
    // Sidebar
    {
      name: 'slug',
      type: 'text',
      label: 'Slug',
      required: true,
      unique: true,
      index: true,
      access: { update: canUpdateSlug },
      admin: {
        position: 'sidebar',
        description:
          'Wordt automatisch gemaakt uit de titel. Na publicatie kan alleen de eindredactie dit wijzigen.',
      },
    },
    {
      name: 'publishedAt',
      type: 'date',
      label: 'Publicatiedatum',
      index: true,
      access: { create: eindredacteurOrUpField, update: eindredacteurOrUpField },
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMMM yyyy HH:mm' },
        description: 'Wordt bij de eerste publicatie ingevuld als dit leeg is.',
      },
    },
    {
      name: 'readyForReview',
      type: 'checkbox',
      label: 'Klaar voor beoordeling',
      defaultValue: false,
      access: { read: loggedInField },
      admin: { position: 'sidebar' },
    },
    {
      name: 'reviewNote',
      type: 'textarea',
      label: 'Opmerking eindredactie',
      maxLength: 500,
      access: {
        read: loggedInField,
        create: eindredacteurOrUpField,
        update: eindredacteurOrUpField,
      },
      admin: { position: 'sidebar' },
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'gebruikers',
      label: 'Aangemaakt door',
      access: { read: loggedInField, update: noOne },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'everPublished',
      type: 'checkbox',
      defaultValue: false,
      access: { read: loggedInField, update: noOne },
      admin: { hidden: true },
    },
  ],
};
