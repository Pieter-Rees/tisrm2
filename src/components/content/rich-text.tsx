'use client';

import { Box, Flex, Heading, Text, VisuallyHidden } from '@chakra-ui/react';
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical';
import type { Route } from 'next';
import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import { BsStarFill } from 'react-icons/bs';

import { NEWS_FOCUS_RING } from '@/components/news/focus-ring';
import { COMPONENT_SPACING, SPACING_SCALE } from '@/constants/layout';
import {
  HEADING_STYLES,
  LIST_STYLES,
  PARAGRAPH_STYLES,
  PROSE_STACK_GAP,
  SECTION_SPACING,
} from '@/constants/typography';
import { getSafeHref } from '@/lib/safe-url';
import { toSectionId } from '@/lib/section-id';

/**
 * Renders the Lexical JSON of a CMS rich-text field with the site's prose
 * styles. Only the node types the news editor allows get their own markup;
 * anything else falls back to its children or text, so unexpected content
 * never breaks the page. Content is rendered as React elements only, never
 * as raw HTML.
 */

/** The parts of a serialized Lexical node this renderer reads. */
type RichTextNode = {
  type?: string;
  children?: RichTextNode[];
  text?: string;
  format?: number | string;
  tag?: string;
  listType?: string;
  url?: string;
  fields?: {
    url?: string;
    newTab?: boolean;
    linkType?: string;
  } | null;
};

const TEXT_FORMAT_BOLD = 1;
const TEXT_FORMAT_ITALIC = 2;

/** Plain text of a node and its descendants, for heading ids. */
function getPlainText(node: RichTextNode): string {
  if (typeof node.text === 'string') return node.text;
  return (node.children ?? []).map(getPlainText).join('');
}

/** Per-render state: heading ids must stay unique within one document. */
type RenderContext = {
  usedIds: Map<string, number>;
};

function getUniqueId(context: RenderContext, text: string): string | undefined {
  const base = toSectionId(text);
  if (!base) return undefined;
  const count = context.usedIds.get(base) ?? 0;
  context.usedIds.set(base, count + 1);
  return count === 0 ? base : `${base}-${count + 1}`;
}

function renderChildren(
  node: RichTextNode,
  context: RenderContext,
): ReactNode[] {
  return (node.children ?? []).map((child, index) =>
    renderNode(child, index, context),
  );
}

function renderText(node: RichTextNode, key: number): ReactNode {
  const format = typeof node.format === 'number' ? node.format : 0;
  let content: ReactNode = node.text ?? '';

  if (format & TEXT_FORMAT_ITALIC) content = <em>{content}</em>;
  if (format & TEXT_FORMAT_BOLD) {
    content = (
      <Box as="strong" fontWeight="semibold">
        {content}
      </Box>
    );
  }

  return <Fragment key={key}>{content}</Fragment>;
}

function renderLink(
  node: RichTextNode,
  key: number,
  context: RenderContext,
): ReactNode {
  const children = renderChildren(node, context);
  const href = getSafeHref(node.fields?.url ?? node.url);

  if (!href) return <Fragment key={key}>{children}</Fragment>;

  const opensNewTab = Boolean(node.fields?.newTab);
  const newTabProps =
    opensNewTab ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  const content = (
    <>
      {children}
      {opensNewTab && (
        <VisuallyHidden>{' (opent in nieuw venster)'}</VisuallyHidden>
      )}
    </>
  );

  return (
    <Box
      asChild
      key={key}
      color="text.accent"
      fontWeight="medium"
      textDecoration="underline"
      textUnderlineOffset="3px"
      transition="color 0.2s ease"
      _hover={{ color: 'blue.900' }}
      _focusVisible={NEWS_FOCUS_RING}
    >
      {href.startsWith('/') ?
        <Link href={href as Route} {...newTabProps}>
          {content}
        </Link>
      : <a href={href} {...newTabProps}>
          {content}
        </a>
      }
    </Box>
  );
}

/** A list item that holds only a nested list (Lexical's indent structure). */
function isNestedListHolder(node: RichTextNode): boolean {
  const children = node.children ?? [];
  return children.length > 0 && children.every(child => child.type === 'list');
}

/** Splits list item children into inline content and nested lists. */
function renderListItemContent(
  item: RichTextNode,
  context: RenderContext,
): { inline: ReactNode[]; nested: ReactNode[] } {
  const inline: ReactNode[] = [];
  const nested: ReactNode[] = [];
  (item.children ?? []).forEach((child, index) => {
    if (child.type === 'list') {
      nested.push(renderList(child, index, context));
    } else {
      inline.push(renderNode(child, index, context));
    }
  });
  return { inline, nested };
}

function renderNestedLists(nested: ReactNode[]): ReactNode {
  return nested.length > 0 ?
      <Box mt={SPACING_SCALE.xs} pl={SPACING_SCALE.sm}>
        {nested}
      </Box>
    : null;
}

function renderBulletList(
  node: RichTextNode,
  key: number,
  context: RenderContext,
): ReactNode {
  return (
    <Box as="ul" role="list" key={key} {...LIST_STYLES.unordered} m="0">
      {(node.children ?? []).map((item, index) => {
        if (isNestedListHolder(item)) {
          return (
            <Box as="li" key={index} listStyleType="none">
              {renderNestedLists(renderListItemContent(item, context).nested)}
            </Box>
          );
        }
        const { inline, nested } = renderListItemContent(item, context);
        return (
          <Box as="li" key={index} {...LIST_STYLES.item}>
            <Box {...LIST_STYLES.itemIcon} aria-hidden="true">
              <BsStarFill size="16px" />
            </Box>
            <Box minW="0" flex="1">
              <Box as="span">{inline}</Box>
              {renderNestedLists(nested)}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

function renderNumberedList(
  node: RichTextNode,
  key: number,
  context: RenderContext,
): ReactNode {
  let number = 0;

  return (
    <Box as="ol" role="list" key={key} m="0" pl="0" listStyleType="none">
      {(node.children ?? []).map((item, index) => {
        if (isNestedListHolder(item)) {
          return (
            <Box as="li" key={index} mb={SPACING_SCALE.sm}>
              {renderNestedLists(renderListItemContent(item, context).nested)}
            </Box>
          );
        }
        number += 1;
        const { inline, nested } = renderListItemContent(item, context);
        return (
          <Flex
            as="li"
            key={index}
            gap={SPACING_SCALE.sm}
            mb={SPACING_SCALE.sm}
          >
            <Box
              flexShrink="0"
              minW="7"
              h="7"
              px="2"
              borderRadius="full"
              bg="blue.700"
              color="text.inverse"
              fontSize="sm"
              fontWeight="semibold"
              display="flex"
              alignItems="center"
              justifyContent="center"
            >
              {number}
            </Box>
            <Box minW="0" flex="1">
              <Text {...PARAGRAPH_STYLES.body}>{inline}</Text>
              {renderNestedLists(nested)}
            </Box>
          </Flex>
        );
      })}
    </Box>
  );
}

function renderList(
  node: RichTextNode,
  key: number,
  context: RenderContext,
): ReactNode {
  return node.listType === 'number' ?
      renderNumberedList(node, key, context)
    : renderBulletList(node, key, context);
}

function renderHeading(
  node: RichTextNode,
  key: number,
  context: RenderContext,
): ReactNode {
  // The page owns the h1; h1 in content becomes h2, h4–h6 become h3.
  const isMajor = node.tag === 'h1' || node.tag === 'h2';

  if (isMajor) {
    return (
      <Heading
        as="h2"
        key={key}
        id={getUniqueId(context, getPlainText(node))}
        scrollMarginTop="var(--headerHeight)"
        {...HEADING_STYLES.h2}
        mb="0"
        mt={key > 0 ? SECTION_SPACING.small : '0'}
      >
        {renderChildren(node, context)}
      </Heading>
    );
  }

  return (
    <Heading as="h3" key={key} {...HEADING_STYLES.h3} mb="0">
      {renderChildren(node, context)}
    </Heading>
  );
}

function renderNode(
  node: RichTextNode,
  key: number,
  context: RenderContext,
): ReactNode {
  if (!node || typeof node !== 'object') return null;

  switch (node.type) {
    case 'text':
      return renderText(node, key);
    case 'linebreak':
      return <br key={key} />;
    case 'paragraph':
      if (!node.children?.length) return null;
      return (
        <Text key={key} {...PARAGRAPH_STYLES.body}>
          {renderChildren(node, context)}
        </Text>
      );
    case 'heading':
      return renderHeading(node, key, context);
    case 'list':
      return renderList(node, key, context);
    case 'quote':
      return (
        <Box
          as="blockquote"
          key={key}
          m="0"
          borderLeft="4px solid"
          borderColor="gold.400"
          pl={COMPONENT_SPACING.card.md}
          {...HEADING_STYLES.quote}
          fontSize={{ base: 'xl', md: '2xl' }}
        >
          {renderChildren(node, context)}
        </Box>
      );
    case 'link':
    case 'autolink':
      return renderLink(node, key, context);
    default:
      if (node.children) {
        return <Fragment key={key}>{renderChildren(node, context)}</Fragment>;
      }
      return typeof node.text === 'string' ? node.text : null;
  }
}

type RichTextProps = {
  /** Lexical editor state as stored by Payload. */
  content: SerializedEditorState | null | undefined;
};

export default function RichText({ content }: RichTextProps) {
  const root = content?.root as RichTextNode | undefined;
  if (!root?.children?.length) return null;

  const context: RenderContext = { usedIds: new Map() };

  return (
    <Flex direction="column" gap={PROSE_STACK_GAP} align="stretch">
      {renderChildren(root, context)}
    </Flex>
  );
}
