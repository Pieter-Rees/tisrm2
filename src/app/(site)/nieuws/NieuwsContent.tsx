'use client';

import { Box, Flex, Text } from '@chakra-ui/react';

import Breadcrumb from '@/components/breadcrumb';
import { ContentLink, PageCta } from '@/components/content';
import { UnifiedLayout } from '@/components/layout';
import {
  NewsCard,
  NewsCategoryFilter,
  NewsPagination,
} from '@/components/news';
import PageHero from '@/components/page-hero';
import { NAVIGATION_ROUTES } from '@/constants/app';
import { COMPONENT_SPACING, GRID_CONFIGS } from '@/constants/layout';
import { PARAGRAPH_STYLES, SECTION_SPACING } from '@/constants/typography';
import { PAGE_META } from '@/lib/seo/pageMeta';
import type { NewsCardView, NewsCategoryView } from '@/types/news';

type NieuwsContentProps = {
  posts: readonly NewsCardView[];
  /** Categories with at least one live post. */
  categories: readonly NewsCategoryView[];
  /** Slug from `?categorie=`, undefined for all posts. */
  activeSlug?: string | undefined;
  currentPage: number;
  totalPages: number;
};

function PostsSection({
  posts,
  categories,
  activeSlug,
  currentPage,
  totalPages,
}: NieuwsContentProps) {
  // Nothing published yet: only the message, no filter or pagination.
  if (posts.length === 0 && !activeSlug) {
    return (
      <Text {...PARAGRAPH_STYLES.large}>
        Er zijn nog geen nieuwsberichten. Kijk binnenkort nog eens.
      </Text>
    );
  }

  return (
    <>
      <NewsCategoryFilter categories={categories} activeSlug={activeSlug} />

      {posts.length === 0 ?
        <Flex direction="column" gap={COMPONENT_SPACING.grid.xs}>
          <Text {...PARAGRAPH_STYLES.large}>
            Er zijn geen berichten in deze categorie.
          </Text>
          <ContentLink
            href={NAVIGATION_ROUTES.news}
            label="Bekijk alle berichten"
          />
        </Flex>
      : <>
          <Box
            as="ul"
            role="list"
            display="grid"
            listStyleType="none"
            m="0"
            p="0"
            gridTemplateColumns={GRID_CONFIGS.doubleColumn}
            gap={COMPONENT_SPACING.grid.sm}
            alignItems="stretch"
          >
            {posts.map(post => (
              <NewsCard key={post.slug} post={post} />
            ))}
          </Box>
          <NewsPagination
            currentPage={currentPage}
            totalPages={totalPages}
            categorie={activeSlug}
          />
        </>
      }
    </>
  );
}

export default function NieuwsContent(props: NieuwsContentProps) {
  return (
    <>
      <PageHero
        title={PAGE_META.news.heading}
        description={PAGE_META.news.lead}
        withoutImage
        ctaLabel="Neem contact op"
        ctaHref={NAVIGATION_ROUTES.contact}
      />

      <UnifiedLayout breadcrumb={<Breadcrumb />}>
        <Flex direction="column" gap={SECTION_SPACING.medium}>
          <Text {...PARAGRAPH_STYLES.lead}>{PAGE_META.news.lead}</Text>

          <Flex
            as="section"
            id="berichten"
            aria-label="Berichten"
            direction="column"
            gap={COMPONENT_SPACING.section.xs}
            scrollMarginTop="var(--headerHeight)"
          >
            <PostsSection {...props} />
          </Flex>

          <PageCta
            title="Vragen over uw eigen situatie?"
            text="Onze adviseurs leggen graag uit wat dit voor uw onderneming betekent en welke dekking daarbij past."
            actionLabel="Neem contact op"
            actionHref={NAVIGATION_ROUTES.contact}
          />
        </Flex>
      </UnifiedLayout>
    </>
  );
}
