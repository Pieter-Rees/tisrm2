'use client';

import { SPACING_PATTERNS } from '@/constants/layout';
import type { FooterLogosProps } from '@/types/components';
import { Box, Flex } from '@chakra-ui/react';
import Image from 'next/image';
// import {
//   footerLogosContainerStyles,
//   footerLogoItemStyles,
// } from '@/styles/components/utility.styles';

// Width/height are each file's intrinsic size so Next keeps the right aspect
// ratio; CSS below scales them to the shared 200px column.
const logos = [
  { src: '/logos/sbb.png', alt: 'SBB Logo', width: 600, height: 600 },
  { src: '/logos/grmc.png', alt: 'GRMC Logo', width: 714, height: 178 },
  { src: '/logos/kifid.png', alt: 'Kifid Logo', width: 570, height: 150 },
] as const;

export default function FooterLogos({ height = 'auto' }: FooterLogosProps) {
  return (
    <Flex
      backgroundColor="gray.100"
      flexDirection={{ base: 'column', md: 'row' }}
      py={SPACING_PATTERNS.page.section}
      gap={SPACING_PATTERNS.page.section}
      width="full"
      justifyContent="center"
      alignItems="center"
      mt={SPACING_PATTERNS.page.section}
    >
      {logos.map(({ src, alt, width, height: intrinsicHeight }) => (
        <Box key={src} height={height} width="200px">
          <Image
            src={src}
            alt={alt}
            width={width}
            height={intrinsicHeight}
            style={{ width: '100%', height: 'auto', objectFit: 'contain' }}
          />
        </Box>
      ))}
    </Flex>
  );
}
