'use client';

import { Flex, Text } from '@chakra-ui/react';

import { SPACING_SCALE } from '@/constants/layout';
import { HEADING_STYLES, PARAGRAPH_STYLES } from '@/constants/typography';
import { formatNewsDate } from '@/lib/news/format';

type NewsMetaProps = {
  categoryName: string;
  /** ISO 8601 date-time string. */
  publishedAt: string;
};

/** Category and publication date shown above a news title or article. */
export default function NewsMeta({ categoryName, publishedAt }: NewsMetaProps) {
  return (
    <Flex wrap="wrap" align="baseline" columnGap={SPACING_SCALE.xs}>
      <Text as="span" {...HEADING_STYLES.eyebrow} color="text.accent">
        {categoryName}
      </Text>
      <Text as="span" {...PARAGRAPH_STYLES.small} aria-hidden="true">
        ·
      </Text>
      <Text asChild {...PARAGRAPH_STYLES.small}>
        <time dateTime={publishedAt}>{formatNewsDate(publishedAt)}</time>
      </Text>
    </Flex>
  );
}
