import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import type { MetadataRoute } from 'next';
import { connection } from 'next/server';

import {
  APP_CONFIG,
  NAVIGATION_ROUTES,
  getKnowledgeArticlePath,
  getNewsArticlePath,
} from '@/constants/app';
import { KNOWLEDGE_ARTICLES } from '@/data/kennisbank';
import { getAllNewsSlugsForSitemap } from '@/lib/news/queries';

/** The public pages live in the (site) route group. */
const appDir = join(process.cwd(), 'src', 'app', '(site)');

/**
 * Newest modification time of the files that make up a route, so every URL
 * gets its own lastmod instead of one shared constant. Falls back to
 * APP_CONFIG.contentUpdatedAt when the sources are not readable (e.g. a
 * runtime that ships only the build output).
 */
function getRouteLastModified(path: string): Date {
  const routeDir = join(appDir, ...path.split('/').filter(Boolean));

  try {
    const modifiedTimes = readdirSync(routeDir, { withFileTypes: true })
      .filter(entry => entry.isFile())
      .map(entry => statSync(join(routeDir, entry.name)).mtimeMs);

    if (modifiedTimes.length > 0) {
      return new Date(Math.max(...modifiedTimes));
    }
  } catch {
    // Fall through to the configured date below.
  }

  return new Date(APP_CONFIG.contentUpdatedAt);
}

const marketingRoutes: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority: number;
}> = [
  { path: NAVIGATION_ROUTES.home, changeFrequency: 'weekly', priority: 1 },
  {
    path: NAVIGATION_ROUTES.businessInsurance,
    changeFrequency: 'weekly',
    priority: 0.9,
  },
  { path: NAVIGATION_ROUTES.taxi, changeFrequency: 'weekly', priority: 0.9 },
  {
    path: NAVIGATION_ROUTES.realEstate,
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  {
    path: NAVIGATION_ROUTES.hospitality,
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  {
    path: NAVIGATION_ROUTES.liability,
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  {
    path: NAVIGATION_ROUTES.construction,
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  {
    path: NAVIGATION_ROUTES.absence,
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  {
    path: NAVIGATION_ROUTES.ictCyber,
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  {
    path: NAVIGATION_ROUTES.personalInsurance,
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  {
    path: NAVIGATION_ROUTES.riskAdvice,
    changeFrequency: 'monthly',
    priority: 0.8,
  },
  {
    path: NAVIGATION_ROUTES.knowledgeBase,
    changeFrequency: 'weekly',
    priority: 0.7,
  },
  { path: NAVIGATION_ROUTES.about, changeFrequency: 'monthly', priority: 0.7 },
  {
    path: NAVIGATION_ROUTES.contact,
    changeFrequency: 'monthly',
    priority: 0.7,
  },
  {
    path: NAVIGATION_ROUTES.downloads,
    changeFrequency: 'monthly',
    priority: 0.6,
  },
  {
    path: NAVIGATION_ROUTES.damageReport,
    changeFrequency: 'monthly',
    priority: 0.7,
  },
  {
    path: NAVIGATION_ROUTES.damageReportForm,
    changeFrequency: 'monthly',
    priority: 0.7,
  },
  ...KNOWLEDGE_ARTICLES.map(({ slug }) => ({
    path: getKnowledgeArticlePath(slug),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  })),
];

const toUrl = (path: string) => `${APP_CONFIG.url}${path === '/' ? '' : path}`;

/**
 * Live news posts, read at request time. A database problem must not take
 * the rest of the sitemap down, so it degrades to no posts.
 */
async function getNewsEntries(): Promise<MetadataRoute.Sitemap> {
  let posts: Awaited<ReturnType<typeof getAllNewsSlugsForSitemap>> = [];
  try {
    posts = await getAllNewsSlugsForSitemap();
  } catch (error) {
    console.error('Sitemap: nieuwsberichten konden niet worden geladen.', error);
  }

  const newest = posts.reduce<string | undefined>(
    (latest, { updatedAt }) => (!latest || updatedAt > latest ? updatedAt : latest),
    undefined,
  );

  return [
    {
      url: toUrl(NAVIGATION_ROUTES.news),
      lastModified: newest
        ? new Date(newest)
        : getRouteLastModified(NAVIGATION_ROUTES.news),
      changeFrequency: 'daily',
      priority: 0.7,
    },
    ...posts.map(({ slug, updatedAt }) => ({
      url: toUrl(getNewsArticlePath(slug)),
      lastModified: new Date(updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // News posts come from the CMS: render per request, never at build time.
  await connection();

  const marketing = marketingRoutes.map(({ path, changeFrequency, priority }) => ({
    url: toUrl(path),
    lastModified: getRouteLastModified(path),
    changeFrequency,
    priority,
  }));

  return [...marketing, ...(await getNewsEntries())];
}
