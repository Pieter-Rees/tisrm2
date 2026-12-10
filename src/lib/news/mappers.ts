/**
 * Maps Payload documents to the plain view models the news components use.
 * Pure functions with type-only imports, so they run in Jest.
 */
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical';

import type {
  Afbeelding,
  Bijlage,
  Categorie,
  NieuwsBericht,
} from '@/payload-types';
import type {
  NewsAttachmentView,
  NewsCardView,
  NewsCategoryView,
  NewsImageView,
} from '@/types/news';

import type { NewsArticleView } from './types';

type Ref<T> = number | T | null | undefined;

const isPopulated = <T extends object>(value: Ref<T>): value is T =>
  typeof value === 'object' && value !== null;

/**
 * Payload prefixes file URLs with serverURL. The site serves them itself, so
 * keep only the path: next/image then treats them as local images.
 */
export function toSitePath(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url, 'http://localhost');
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return null;
  }
}

export function toCategoryView(category: Ref<Categorie>): NewsCategoryView | null {
  if (!isPopulated(category)) return null;
  return { name: category.name, slug: category.slug };
}

export function toImageView(image: Ref<Afbeelding>): NewsImageView | undefined {
  if (!isPopulated(image)) return undefined;
  const url = toSitePath(image.url);
  if (!url || !image.width || !image.height) return undefined;
  return { url, alt: image.alt, width: image.width, height: image.height };
}

export function toAttachmentView(file: Ref<Bijlage>): NewsAttachmentView | null {
  if (!isPopulated(file)) return null;
  const url = toSitePath(file.url);
  if (!url) return null;
  return {
    title: file.title,
    url,
    filesize: file.filesize ?? 0,
    mimeType: file.mimeType ?? 'application/pdf',
  };
}

/** Null when the post lacks what a public card needs (category, date). */
export function toCardView(post: NieuwsBericht): NewsCardView | null {
  const category = toCategoryView(post.category);
  if (!category || !post.publishedAt) return null;

  return {
    slug: post.slug,
    title: post.title,
    summary: post.summary,
    publishedAt: post.publishedAt,
    category,
    leadPhoto: toImageView(post.leadPhoto),
  };
}

const trimmedOrUndefined = (value: string | null | undefined) =>
  value && value.trim() ? value.trim() : undefined;

export function toArticleView(post: NieuwsBericht): NewsArticleView | null {
  const card = toCardView(post);
  if (!card) return null;

  return {
    ...card,
    body: post.body as unknown as SerializedEditorState,
    attachments: (post.attachments ?? [])
      .map(toAttachmentView)
      .filter((file): file is NewsAttachmentView => file !== null),
    metaTitle: trimmedOrUndefined(post.metaTitle),
    metaDescription: trimmedOrUndefined(post.metaDescription),
    updatedAt: post.updatedAt,
  };
}
