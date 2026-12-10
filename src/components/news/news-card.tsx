'use client';

import { Box, Flex, Heading, Text } from '@chakra-ui/react';
import type { Route } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { ContentLink } from '@/components/content';
import { getNewsArticlePath } from '@/constants/app';
import { COMPONENT_SPACING, SPACING_SCALE } from '@/constants/layout';
import { HEADING_STYLES, PARAGRAPH_STYLES } from '@/constants/typography';
import type { NewsCardView } from '@/types/news';

import { NEWS_FOCUS_RING } from './focus-ring';
import NewsMeta from './news-meta';

type NewsCardProps = {
  post: NewsCardView;
};

/** Teaser card for one news post. Renders as a list item. */
export default function NewsCard({ post }: NewsCardProps) {
  const href = getNewsArticlePath(post.slug);

  return (
    <Flex
      as="li"
      direction="column"
      minW="0"
      bg="white"
      border="1px solid"
      borderColor="gray.200"
      borderRadius="xl"
      boxShadow="md"
      overflow="hidden"
    >
      {post.leadPhoto && (
        <Box position="relative" aspectRatio="16 / 9" bg="gray.100">
          <Image
            src={post.leadPhoto.url}
            alt={post.leadPhoto.alt}
            fill
            sizes="(min-width: 48em) 50vw, 100vw"
            loading="lazy"
            style={{ objectFit: 'cover' }}
          />
        </Box>
      )}
      <Flex
        direction="column"
        gap={SPACING_SCALE.xs}
        flex="1"
        p={COMPONENT_SPACING.card.md}
      >
        <NewsMeta
          categoryName={post.category.name}
          publishedAt={post.publishedAt}
        />
        <Heading as="h2" {...HEADING_STYLES.h5} mb="0">
          <Box
            asChild
            color="inherit"
            textDecoration="none"
            transition="color 0.2s ease"
            _hover={{
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
              color: 'blue.900',
            }}
            _focusVisible={NEWS_FOCUS_RING}
          >
            <Link href={href as Route}>{post.title}</Link>
          </Box>
        </Heading>
        <Text {...PARAGRAPH_STYLES.bodySmall}>{post.summary}</Text>
        <Box mt="auto" pt={SPACING_SCALE.xs}>
          <ContentLink
            href={href}
            label="Lees het bericht"
            ariaLabel={`Lees het bericht: ${post.title}`}
          />
        </Box>
      </Flex>
    </Flex>
  );
}
