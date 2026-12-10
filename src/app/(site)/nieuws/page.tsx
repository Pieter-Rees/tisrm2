import type { Metadata, Route } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { connection } from 'next/server';

import { WebPageJsonLdLayout } from '@/components/seo/WebPageJsonLdLayout';
import { APP_CONFIG } from '@/constants/app';
import {
  getNewsListCanonicalPath,
  parseNewsListParams,
} from '@/lib/news/list-params';
import {
  getNewsCategoriesWithPosts,
  getNewsCategoryBySlug,
  getNewsPage,
} from '@/lib/news/queries';
import { buildPageMetadata } from '@/lib/seo/buildPageMetadata';
import { PAGE_META } from '@/lib/seo/pageMeta';

import NieuwsContent from './NieuwsContent';

type NieuwsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  searchParams,
}: NieuwsPageProps): Promise<Metadata> {
  const base = buildPageMetadata(PAGE_META.news);
  const params = parseNewsListParams(await searchParams);

  // Invalid views 404 or redirect in the page; plain /nieuws is indexable.
  if (params.kind !== 'ok' || (params.page === 1 && !params.categorySlug)) {
    return base;
  }

  const canonical = getNewsListCanonicalPath(params);

  return {
    ...base,
    alternates: { canonical },
    openGraph: { ...base.openGraph, url: `${APP_CONFIG.url}${canonical}` },
    robots: { index: false, follow: true },
  };
}

export default async function Nieuws({ searchParams }: NieuwsPageProps) {
  // Posts live in the database: render per request, never at build time.
  await connection();

  const params = parseNewsListParams(await searchParams);
  if (params.kind === 'notFound') notFound();
  if (params.kind === 'redirect') permanentRedirect(params.href as Route);

  const { page, categorySlug } = params;

  // Unknown categories and categories without live posts are both a 404.
  if (categorySlug && !(await getNewsCategoryBySlug(categorySlug))) {
    notFound();
  }

  const [result, categories] = await Promise.all([
    getNewsPage({ page, categorySlug: categorySlug ?? null }),
    getNewsCategoriesWithPosts(),
  ]);

  if (page > 1 && result.items.length === 0) notFound();

  return (
    <WebPageJsonLdLayout pageKey="news" withBreadcrumbs>
      <NieuwsContent
        posts={result.items}
        categories={categories}
        activeSlug={categorySlug}
        currentPage={page}
        totalPages={result.totalPages}
      />
    </WebPageJsonLdLayout>
  );
}
