import { revalidatePath, revalidateTag } from 'next/cache';
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  PayloadRequest,
} from 'payload';

/** Cache tags used by src/lib/news/queries.ts. */
export const NEWS_TAG = 'nieuws';
export const CATEGORIES_TAG = 'categorieen';
export const newsPostTag = (slug: string) => `nieuws:${slug}`;

type SlugDoc = { slug?: string | null } | null | undefined;

/**
 * Expires the given tags right away (`expire: 0`: the next request refetches
 * instead of getting stale data) and the sitemap. Never throws: a failed
 * revalidation must not fail the save, so it is logged instead.
 */
export function expireTags(req: PayloadRequest, tags: Iterable<string>): void {
  if (req.context?.['disableRevalidate']) return;

  try {
    for (const tag of new Set(tags)) {
      revalidateTag(tag, { expire: 0 });
    }
    revalidatePath('/sitemap.xml');
  } catch (error) {
    req.payload.logger.error({
      err: error,
      msg: 'Revalidatie van de nieuwscache is mislukt.',
    });
  }
}

/** Tags touched by a post change: the list, the post, its old slug on rename. */
export function getNewsTags(doc: SlugDoc, previousDoc?: SlugDoc): string[] {
  const tags = [NEWS_TAG];
  if (doc?.slug) tags.push(newsPostTag(doc.slug));
  if (previousDoc?.slug && previousDoc.slug !== doc?.slug) {
    tags.push(newsPostTag(previousDoc.slug));
  }
  return tags;
}

export const revalidateNieuwsAfterChange: CollectionAfterChangeHook = ({
  doc,
  previousDoc,
  req,
}) => {
  expireTags(req, getNewsTags(doc as SlugDoc, previousDoc as SlugDoc));
  return doc;
};

export const revalidateNieuwsAfterDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  expireTags(req, getNewsTags(doc as SlugDoc));
  return doc;
};

/** A category name or slug shows on every card, so the whole list expires. */
export const revalidateCategorieAfterChange: CollectionAfterChangeHook = ({ doc, req }) => {
  expireTags(req, [CATEGORIES_TAG, NEWS_TAG]);
  return doc;
};

export const revalidateCategorieAfterDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  expireTags(req, [CATEGORIES_TAG, NEWS_TAG]);
  return doc;
};

/** Alt text, title or file of an image or PDF changed: posts show them. */
export const revalidateMediaAfterChange: CollectionAfterChangeHook = ({
  doc,
  operation,
  req,
}) => {
  if (operation === 'update') expireTags(req, [NEWS_TAG]);
  return doc;
};
