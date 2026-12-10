'use client';

import { Box, Text } from '@chakra-ui/react';

import { COMPONENT_SPACING, SPACING_SCALE } from '@/constants/layout';
import { PARAGRAPH_STYLES } from '@/constants/typography';

type MediaPlaceholderProps = {
  /** What still has to be delivered, for example "Foto volgt". */
  label?: string;
  /** Extra context, such as the subject that is still being chosen. */
  note?: string;
  /** CSS aspect ratio of the reserved space. */
  aspectRatio?: string;
  /** Renders light-on-dark, for use inside a navy hero. */
  onDark?: boolean;
  /** Pins the label below the fixed header so it clears bottom-aligned hero copy. */
  contentAlign?: 'center' | 'top';
};

export default function MediaPlaceholder({
  label = 'Foto volgt',
  note,
  aspectRatio = '16 / 9',
  onDark = false,
  contentAlign = 'center',
}: MediaPlaceholderProps) {
  const alignsTop = contentAlign === 'top';

  return (
    <Box
      width="full"
      height={aspectRatio === 'auto' ? 'full' : undefined}
      aspectRatio={aspectRatio === 'auto' ? undefined : aspectRatio}
      borderRadius="xl"
      border="2px dashed"
      borderColor={onDark ? 'whiteAlpha.500' : 'gray.300'}
      bg={onDark ? 'navy.800' : 'gray.50'}
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent={alignsTop ? 'flex-start' : 'center'}
      textAlign="center"
      gap={SPACING_SCALE.xs}
      px={COMPONENT_SPACING.card.md}
      pt={alignsTop ? { base: 28, md: 36 } : undefined}
    >
      <Text
        {...PARAGRAPH_STYLES.body}
        fontWeight="semibold"
        color={onDark ? 'whiteAlpha.900' : 'gray.600'}
      >
        {label}
      </Text>
      {note && (
        <Text
          {...PARAGRAPH_STYLES.small}
          color={onDark ? 'whiteAlpha.700' : 'gray.500'}
        >
          {note}
        </Text>
      )}
    </Box>
  );
}
