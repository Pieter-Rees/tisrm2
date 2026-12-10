import type { MetadataRoute } from 'next';

import { APP_CONFIG } from '@/constants/app';

/**
 * Crawlers named in their own group ignore the `*` group, so every group
 * repeats the CMS paths that must stay out of search results.
 */
const DISALLOWED_PATHS = ['/admin', '/api'];

const USER_AGENTS = [
  '*',
  'Googlebot',
  'Bingbot',
  'GPTBot',
  'ChatGPT-User',
  'PerplexityBot',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'anthropic-ai',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: USER_AGENTS.map(userAgent => ({
      userAgent,
      allow: '/',
      disallow: DISALLOWED_PATHS,
    })),
    sitemap: `${APP_CONFIG.url}/sitemap.xml`,
  };
}
