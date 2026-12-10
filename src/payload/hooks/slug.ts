import type { CollectionBeforeValidateHook, CollectionSlug, Where } from 'payload';

import { findUniqueSlug, slugify } from '@/lib/news/slug';

type SlugData = { slug?: string | null } & Record<string, unknown>;

/**
 * Fills `slug` from `sourceField` when it is empty, normalises a typed slug,
 * and adds -2, -3, … when another document already uses it.
 */
export const makeSlugHook =
  (collection: CollectionSlug, sourceField: string): CollectionBeforeValidateHook =>
  async ({ data, operation, originalDoc, req }) => {
    if (!data) return data;
    const next = data as SlugData;
    const typed = typeof next.slug === 'string' ? next.slug : '';
    const isUpdate = operation === 'update';
    const stored = isUpdate ? (originalDoc as SlugData | undefined) : undefined;
    const source = next[sourceField] ?? stored?.[sourceField];

    // No slug in this request (field access removed it, or partial update): keep the stored one.
    if (!typed && next.slug === undefined && isUpdate) return data;

    const base = slugify(typed || (typeof source === 'string' ? source : ''));
    if (!base) return data; // required-validation reports the empty slug

    const ownId = (stored as { id?: number | string } | undefined)?.id;
    next.slug = await findUniqueSlug(base, async candidate => {
      const where: Where = { slug: { equals: candidate } };
      const result = await req.payload.count({
        collection,
        where: ownId === undefined ? where : { and: [where, { id: { not_equals: ownId } }] },
        req,
      });
      return result.totalDocs > 0;
    });

    return data;
  };
