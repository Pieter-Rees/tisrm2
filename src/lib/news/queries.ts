import 'server-only';

import config from '@payload-config';
import { unstable_cache } from 'next/cache';
import { getPayload, type Where } from 'payload';

import type { NieuwsBericht } from '@/payload-types';
import { CATEGORIES_TAG, NEWS_TAG, newsPostTag } from '@/payload/hooks/revalidate';
import type { NewsCardView, NewsCategoryView } from '@/types/news';

import { toArticleView, toCardView } from './mappers';
import { MAX_SLUG_LENGTH } from './slug';
import type { NewsArticleView, NewsPageResult, NewsSitemapEntry } from './types';

/**
 * Read side of the news section. Every query runs at request time (the pages
 * call connection() or are dynamic), never during `next build`, and is cached
 * with the tags the Payload hooks expire on every change. The 60 s fallback
 * covers posts whose publication date lies in the future.
 */

export const NEWS_PAGE_SIZE = 12;
const FALLBACK_REVALIDATE_SECONDS = 60;

const getClient = () => getPayload({ config });

/** Live: published and the publication date has passed. */
const liveWhere = (): Where => ({
  and: [
    { _status: { equals: 'published' } },
    { publishedAt: { less_than_equal: new Date().toISOString() } },
  ],
});

const toCards = (docs: NieuwsBericht[]) =>
  docs.map(toCardView).filter((card): card is NewsCardView => card !== null);

const fetchNewsPage = unstable_cache(
  async (page: number, categorySlug: string | null): Promise<NewsPageResult> => {
    const payload = await getClient();
    const filters: Where[] = [liveWhere()];
    if (categorySlug) filters.push({ 'category.slug': { equals: categorySlug } });

    const result = await payload.find({
      collection: 'nieuws',
      where: { and: filters },
      sort: ['-publishedAt', 'title'],
      limit: NEWS_PAGE_SIZE,
      page,
      depth: 1,
      overrideAccess: false,
      select: {
        slug: true,
        title: true,
        summary: true,
        publishedAt: true,
        category: true,
        leadPhoto: true,
      },
    });

    return {
      items: toCards(result.docs as NieuwsBericht[]),
      totalPages: Math.max(1, result.totalPages),
      totalDocs: result.totalDocs,
      page,
    };
  },
  ['news-page'],
  { tags: [NEWS_TAG, CATEGORIES_TAG], revalidate: FALLBACK_REVALIDATE_SECONDS },
);

/**
 * One page of live posts, newest first (ties by title), 12 per page.
 * `page` past `totalPages` returns no items; the page should 404 then.
 *
 * Every distinct (page, category) pair is a cache entry, so only pages that
 * exist and categories with live posts are queried. Page 1 (cached anyway)
 * supplies the page count; anything else returns an empty page.
 */
export async function getNewsPage({
  page = 1,
  categorySlug,
}: {
  page?: number;
  categorySlug?: string | null | undefined;
} = {}): Promise<NewsPageResult> {
  const safePage = Number.isInteger(page) && page > 0 ? page : 1;
  const emptyPage = (totalPages: number, totalDocs: number): NewsPageResult => ({
    items: [],
    totalPages,
    totalDocs,
    page: safePage,
  });

  if (categorySlug && !(await getNewsCategoryBySlug(categorySlug))) {
    return emptyPage(1, 0);
  }

  const first = await fetchNewsPage(1, categorySlug || null);
  if (safePage === 1) return first;
  if (safePage > first.totalPages) return emptyPage(first.totalPages, first.totalDocs);
  return fetchNewsPage(safePage, categorySlug || null);
}

const fetchCategoriesWithPosts = unstable_cache(
  async (): Promise<NewsCategoryView[]> => {
    const payload = await getClient();
    const posts = await payload.find({
      collection: 'nieuws',
      where: liveWhere(),
      pagination: false,
      depth: 0,
      overrideAccess: false,
      select: { category: true },
    });

    const ids = [
      ...new Set(
        posts.docs
          .map(post => (typeof post.category === 'object' ? post.category?.id : post.category))
          .filter((id): id is number => typeof id === 'number'),
      ),
    ];
    if (ids.length === 0) return [];

    const categories = await payload.find({
      collection: 'categorieen',
      where: { id: { in: ids } },
      sort: 'name',
      pagination: false,
      depth: 0,
      overrideAccess: false,
    });

    return categories.docs.map(({ name, slug }) => ({ name, slug }));
  },
  ['news-categories-with-posts'],
  { tags: [NEWS_TAG, CATEGORIES_TAG], revalidate: FALLBACK_REVALIDATE_SECONDS },
);

/** Categories that have at least one live post, sorted by name. */
export async function getNewsCategoriesWithPosts(): Promise<NewsCategoryView[]> {
  return fetchCategoriesWithPosts();
}

/**
 * The category for `?categorie=`, or null when it does not exist or has no
 * live posts (the overview should 404 then).
 */
export async function getNewsCategoryBySlug(
  slug: string,
): Promise<NewsCategoryView | null> {
  const categories = await fetchCategoriesWithPosts();
  return categories.find(category => category.slug === slug) ?? null;
}

/** Shape of every slug the CMS stores; anything else cannot match a post. */
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** True for a string that could be a stored slug. */
export function isPossibleSlug(slug: string): boolean {
  return slug.length > 0 && slug.length <= MAX_SLUG_LENGTH && SLUG_PATTERN.test(slug);
}

/**
 * The live version of a post, or null (draft, scheduled, unpublished,
 * unknown). A slug no post can have returns null without a query or a
 * cache entry.
 */
export async function getNewsArticle(slug: string): Promise<NewsArticleView | null> {
  if (!isPossibleSlug(slug)) return null;

  return unstable_cache(
    async (): Promise<NewsArticleView | null> => {
      const payload = await getClient();
      const result = await payload.find({
        collection: 'nieuws',
        where: { and: [liveWhere(), { slug: { equals: slug } }] },
        limit: 1,
        depth: 1,
        draft: false,
        overrideAccess: false,
      });
      const post = result.docs[0] as NieuwsBericht | undefined;
      return post ? toArticleView(post) : null;
    },
    ['news-article', slug],
    {
      tags: [NEWS_TAG, newsPostTag(slug), CATEGORIES_TAG],
      revalidate: FALLBACK_REVALIDATE_SECONDS,
    },
  )();
}

const fetchSitemapEntries = unstable_cache(
  async (): Promise<NewsSitemapEntry[]> => {
    const payload = await getClient();
    const result = await payload.find({
      collection: 'nieuws',
      where: liveWhere(),
      sort: '-publishedAt',
      pagination: false,
      depth: 0,
      overrideAccess: false,
      select: { slug: true, updatedAt: true },
    });
    return result.docs.map(({ slug, updatedAt }) => ({ slug, updatedAt }));
  },
  ['news-sitemap'],
  { tags: [NEWS_TAG], revalidate: FALLBACK_REVALIDATE_SECONDS },
);

/** Every live post for /sitemap.xml. */
export async function getAllNewsSlugsForSitemap(): Promise<NewsSitemapEntry[]> {
  return fetchSitemapEntries();
}
