'use client';

import { Box, Flex, Heading, Text } from '@chakra-ui/react';
import { BsDownload, BsFileEarmarkText } from 'react-icons/bs';

import { COMPONENT_SPACING, SPACING_SCALE } from '@/constants/layout';
import {
  CONTENT_WIDTH,
  HEADING_STYLES,
  PARAGRAPH_STYLES,
  PROSE_STACK_GAP,
} from '@/constants/typography';
import { formatFileSize } from '@/lib/news/format';
import type { NewsAttachmentView } from '@/types/news';

import { NEWS_FOCUS_RING } from './focus-ring';

type AttachmentListProps = {
  attachments: readonly NewsAttachmentView[];
};

/** Short file type label from a MIME type, e.g. "PDF". */
function getFileTypeLabel(mimeType: string): string {
  if (mimeType === 'application/pdf') return 'PDF';
  const subtype = mimeType.split('/')[1];
  return subtype ? subtype.toUpperCase() : 'Bestand';
}

/** Formats the visible label, e.g. "Jaarverslag (PDF, 1,2 MB)". */
export function formatAttachmentLabel(attachment: NewsAttachmentView): string {
  return `${attachment.title} (${getFileTypeLabel(attachment.mimeType)}, ${formatFileSize(attachment.filesize)})`;
}

/** "Bijlagen" section on a news post. Renders nothing without attachments. */
export default function AttachmentList({ attachments }: AttachmentListProps) {
  if (attachments.length === 0) return null;

  return (
    <Flex
      as="section"
      aria-labelledby="bijlagen-heading"
      direction="column"
      gap={PROSE_STACK_GAP}
    >
      <Heading as="h2" id="bijlagen-heading" {...HEADING_STYLES.h2} mb="0">
        Bijlagen
      </Heading>
      <Flex
        as="ul"
        role="list"
        direction="column"
        gap="3"
        m="0"
        p="0"
        listStyleType="none"
        maxW={CONTENT_WIDTH.medium}
      >
        {attachments.map(attachment => (
          <Box
            as="li"
            key={attachment.url}
            bg="white"
            border="1px solid"
            borderColor="gray.300"
            boxShadow="sm"
            transition="background 0.2s ease, border-color 0.2s ease"
            _hover={{ bg: 'blue.50', borderColor: 'blue.700' }}
          >
            <Flex
              asChild
              align="flex-start"
              gap={SPACING_SCALE.sm}
              p={COMPONENT_SPACING.card.sm}
              minH="11"
              textDecoration="none"
              _focusVisible={NEWS_FOCUS_RING}
            >
              <a href={attachment.url}>
                <Box
                  as={BsFileEarmarkText}
                  aria-hidden="true"
                  color="blue.700"
                  boxSize="5"
                  flexShrink="0"
                  mt="1"
                />
                <Text
                  as="span"
                  {...PARAGRAPH_STYLES.link}
                  textDecoration="underline"
                  textUnderlineOffset="3px"
                  minW="0"
                  overflowWrap="anywhere"
                >
                  {formatAttachmentLabel(attachment)}
                </Text>
                <Box
                  as={BsDownload}
                  aria-hidden="true"
                  color="blue.700"
                  boxSize="5"
                  flexShrink="0"
                  mt="1"
                  ml="auto"
                />
              </a>
            </Flex>
          </Box>
        ))}
      </Flex>
    </Flex>
  );
}
