'use client';

import { Box, Flex } from '@chakra-ui/react';
import type { Route } from 'next';
import Link from 'next/link';

import { COMPONENT_SPACING } from '@/constants/layout';
import { buildNewsListHref } from '@/lib/news/format';
import type { NewsCategoryView } from '@/types/news';

import { NEWS_FOCUS_RING } from './focus-ring';

type NewsCategoryFilterProps = {
  categories: readonly NewsCategoryView[];
  /**
   * Slug of the selected category. Undefined marks "Alle berichten" as
   * active; a slug that is not in the list marks nothing active.
   */
  activeSlug?: string | undefined;
};

function FilterChip({
  href,
  label,
  isActive,
}: {
  href: string;
  label: string;
  isActive: boolean;
}) {
  return (
    <Box
      asChild
      display="inline-flex"
      alignItems="center"
      minH="11"
      px="4"
      fontFamily="body"
      fontSize="sm"
      fontWeight={isActive ? 'semibold' : 'medium'}
      border="1px solid"
      borderColor={isActive ? 'navy.700' : 'gray.300'}
      bg={isActive ? 'navy.700' : 'transparent'}
      color={isActive ? 'white' : 'text.primary'}
      textDecoration="none"
      transition="background 0.2s ease, border-color 0.2s ease, color 0.2s ease"
      _hover={
        isActive ?
          { bg: 'navy.800', borderColor: 'navy.800' }
        : { bg: 'gray.200', borderColor: 'blue.700' }
      }
      _focusVisible={NEWS_FOCUS_RING}
    >
      <Link href={href as Route} aria-current={isActive ? 'page' : undefined}>
        {label}
      </Link>
    </Box>
  );
}

/** Row of category links above the news grid. */
export default function NewsCategoryFilter({
  categories,
  activeSlug,
}: NewsCategoryFilterProps) {
  if (categories.length === 0) return null;

  return (
    <nav aria-label="Categorieën">
      <Flex
        as="ul"
        role="list"
        wrap="wrap"
        gap={COMPONENT_SPACING.grid.xs}
        m="0"
        p="0"
        listStyleType="none"
      >
        <li>
          <FilterChip
            href={buildNewsListHref()}
            label="Alle berichten"
            isActive={activeSlug === undefined}
          />
        </li>
        {categories.map(category => (
          <li key={category.slug}>
            <FilterChip
              href={buildNewsListHref({ categorie: category.slug })}
              label={category.name}
              isActive={activeSlug === category.slug}
            />
          </li>
        ))}
      </Flex>
    </nav>
  );
}
