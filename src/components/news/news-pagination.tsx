'use client';

import { Button, Grid, Text } from '@chakra-ui/react';
import type { Route } from 'next';
import Link from 'next/link';
import { BsArrowLeft, BsArrowRight } from 'react-icons/bs';

import { SPACING_SCALE } from '@/constants/layout';
import { PARAGRAPH_STYLES } from '@/constants/typography';
import { buildNewsListHref } from '@/lib/news/format';
import { DESIGN_BUTTON_STYLES } from '@/styles/components/button.styles';

import { NEWS_FOCUS_RING } from './focus-ring';

type NewsPaginationProps = {
  currentPage: number;
  totalPages: number;
  /** Active category slug, kept on the page links. */
  categorie?: string | undefined;
};

const pageLinkStyles = {
  ...DESIGN_BUTTON_STYLES.outlineOnLight,
  _focusVisible: NEWS_FOCUS_RING,
} as const;

/** Previous/next links and a page status below the news grid. */
export default function NewsPagination({
  currentPage,
  totalPages,
  categorie,
}: NewsPaginationProps) {
  if (totalPages <= 1) return null;

  const hasPrevious = currentPage > 1;
  const hasNext = currentPage < totalPages;

  return (
    <Grid
      as="nav"
      aria-label="Paginering"
      templateColumns={{ base: '1fr 1fr', md: '1fr auto 1fr' }}
      alignItems="center"
      columnGap={SPACING_SCALE.md}
      rowGap={SPACING_SCALE.sm}
    >
      {hasPrevious && (
        <Button
          asChild
          size="lg"
          {...pageLinkStyles}
          gridColumn="1"
          gridRow="1"
          justifySelf="start"
        >
          <Link
            href={
              buildNewsListHref({ categorie, pagina: currentPage - 1 }) as Route
            }
            rel="prev"
            aria-label="Vorige pagina"
          >
            <BsArrowLeft aria-hidden="true" />
            Vorige
          </Link>
        </Button>
      )}
      <Text
        {...PARAGRAPH_STYLES.small}
        gridColumn={{ base: '1 / -1', md: '2' }}
        gridRow={{ base: '2', md: '1' }}
        textAlign="center"
      >
        Pagina {currentPage} van {totalPages}
      </Text>
      {hasNext && (
        <Button
          asChild
          size="lg"
          {...pageLinkStyles}
          gridColumn={{ base: '2', md: '3' }}
          gridRow="1"
          justifySelf="end"
        >
          <Link
            href={
              buildNewsListHref({ categorie, pagina: currentPage + 1 }) as Route
            }
            rel="next"
            aria-label="Volgende pagina"
          >
            Volgende
            <BsArrowRight aria-hidden="true" />
          </Link>
        </Button>
      )}
    </Grid>
  );
}
