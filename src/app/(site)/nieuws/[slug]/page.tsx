import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { JsonLd } from '@/components/seo/JsonLd';
import { NAVIGATION_ROUTES, getNewsArticlePath } from '@/constants/app';
import { getNewsArticle } from '@/lib/news/queries';
import { buildPageMetadata } from '@/lib/seo/buildPageMetadata';
import {
  getBreadcrumbListSchema,
  getNewsArticleSchema,
  getWebPageSchema,
} from '@/lib/seo/organizationSchema';

import NieuwsArtikelContent from './NieuwsArtikelContent';

type NieuwsArtikelParams = { slug: string };

// Posts live in the database: nothing is prebuilt, every slug renders on
// first request and is then cached until the CMS revalidates it.
export const dynamicParams = true;

export function generateStaticParams(): NieuwsArtikelParams[] {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<NieuwsArtikelParams>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getNewsArticle(slug);

  if (!post) {
    return {};
  }

  const title = post.metaTitle || post.title;
  const description = post.metaDescription || post.summary;
  const base = buildPageMetadata({
    title,
    description,
    path: getNewsArticlePath(post.slug),
  });

  const image =
    post.leadPhoto ?
      {
        url: post.leadPhoto.url,
        width: post.leadPhoto.width,
        height: post.leadPhoto.height,
        alt: post.leadPhoto.alt,
      }
    : null;

  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: 'article',
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      ...(image ? { images: [image] } : {}),
    },
    ...(image ? { twitter: { ...base.twitter, images: [image.url] } } : {}),
  };
}

export default async function NieuwsArtikel({
  params,
}: {
  params: Promise<NieuwsArtikelParams>;
}) {
  const { slug } = await params;
  const post = await getNewsArticle(slug);

  if (!post) {
    notFound();
  }

  const path = getNewsArticlePath(post.slug);
  const description = post.metaDescription || post.summary;

  return (
    <>
      <JsonLd
        data={getWebPageSchema({ name: post.title, description, path })}
      />
      <JsonLd
        data={getNewsArticleSchema({
          headline: post.title,
          description,
          path,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt,
          image: post.leadPhoto?.url,
        })}
      />
      <JsonLd
        data={getBreadcrumbListSchema(
          [
            { name: 'Home', path: '/' },
            { name: 'Nieuws', path: NAVIGATION_ROUTES.news },
            { name: post.title, path },
          ],
          path,
        )}
      />
      <NieuwsArtikelContent post={post} />
    </>
  );
}
