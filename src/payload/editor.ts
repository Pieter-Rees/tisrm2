import {
  BlockquoteFeature,
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical';
import type { Field } from 'payload';

import { validateLinkUrl } from './fields/validation';

/**
 * The only formatting a news post may use: paragraph, H2, H3, bold, italic,
 * lists, quote and links. No H1, raw HTML, embeds, tables or images. Links
 * accept http(s), mailto, tel and relative URLs only.
 */
export const newsEditor = lexicalEditor({
  features: () => [
    ParagraphFeature(),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
    BoldFeature(),
    ItalicFeature(),
    UnorderedListFeature(),
    OrderedListFeature(),
    BlockquoteFeature(),
    LinkFeature({
      enabledCollections: [],
      fields: ({ defaultFields }) =>
        defaultFields.map(
          (field): Field =>
            field.name === 'url'
              ? ({ ...field, validate: (value: unknown) => validateLinkUrl(value) } as Field)
              : (field as Field),
        ),
    }),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
  ],
});
