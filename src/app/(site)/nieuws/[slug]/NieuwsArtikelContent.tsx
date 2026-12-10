'use client';

import { Box, Flex, Text } from '@chakra-ui/react';

import Breadcrumb from '@/components/breadcrumb';
import {
  ContentLink,
  PageCta,
  RichText,
  SectionImage,
} from '@/components/content';
import { UnifiedLayout } from '@/components/layout';
import { AttachmentList, NewsMeta } from '@/components/news';
import { NAVIGATION_ROUTES } from '@/constants/app';
import {
  CONTENT_WIDTH,
  PARAGRAPH_STYLES,
  PROSE_STACK_GAP,
  SECTION_SPACING,
} from '@/constants/typography';
import type { NewsArticleView } from '@/lib/news/types';

type NieuwsArtikelContentProps = {
  post: NewsArticleView;
};

export default function NieuwsArtikelContent({
  post,
}: NieuwsArtikelContentProps) {
  return (
    <UnifiedLayout
      title={post.title}
      breadcrumb={<Breadcrumb currentLabel={post.title} />}
    >
      <Flex direction="column" gap={SECTION_SPACING.medium}>
        <Flex as="article" direction="column" gap={PROSE_STACK_GAP}>
          <NewsMeta
            categoryName={post.category.name}
            publishedAt={post.publishedAt}
          />

          <Text {...PARAGRAPH_STYLES.lead} maxW={CONTENT_WIDTH.medium}>
            {post.summary}
          </Text>

          {post.leadPhoto && (
            <SectionImage
              src={post.leadPhoto.url}
              alt={post.leadPhoto.alt}
              width={post.leadPhoto.width}
              height={post.leadPhoto.height}
              sizes="(min-width: 62em) 800px, 100vw"
              eager
            />
          )}

          <Box maxW={CONTENT_WIDTH.medium}>
            <RichText content={post.body} />
          </Box>
        </Flex>

        <AttachmentList attachments={post.attachments} />

        <Box as="section">
          <ContentLink
            href={NAVIGATION_ROUTES.news}
            label="Terug naar het nieuwsoverzicht"
          />
        </Box>

        <PageCta
          title="Vragen over uw eigen situatie?"
          text="Onze adviseurs leggen graag uit wat dit voor uw onderneming betekent en welke dekking daarbij past."
          actionLabel="Neem contact op"
          actionHref={NAVIGATION_ROUTES.contact}
        />
      </Flex>
    </UnifiedLayout>
  );
}
