'use client';

import { Box, Flex, Heading, Text } from '@chakra-ui/react';
import Image from 'next/image';

import { COMPONENT_SPACING } from '@/constants/layout';
import {
  HEADING_STYLES,
  PARAGRAPH_STYLES,
  PROSE_STACK_GAP,
} from '@/constants/typography';

const partners = [
  { src: '/logos/partners/allianz.png', name: 'Allianz' },
  { src: '/logos/partners/das.png', name: 'DAS' },
  { src: '/logos/partners/de-goudse.png', name: 'De Goudse' },
  { src: '/logos/partners/de-vereende.png', name: 'de Vereende' },
  { src: '/logos/partners/heralife.png', name: 'HeraLife' },
  { src: '/logos/partners/hienfeld.png', name: 'Hienfeld' },
  { src: '/logos/partners/klap.png', name: 'Klap' },
  {
    src: '/logos/partners/nationale-nederlanden.png',
    name: 'Nationale-Nederlanden',
  },
  {
    src: '/logos/partners/polaris-assuradeuren.png',
    name: 'Polaris Assuradeuren',
  },
  {
    src: '/logos/partners/polaris-werk-vitaal-en-verzekeren.png',
    name: 'Polaris Werk, vitaal & verzekeren',
  },
  {
    src: '/logos/partners/turien-en-co.png',
    name: 'Turien & Co Assuradeuren',
  },
  { src: '/logos/partners/vcn.png', name: 'VCN' },
] as const;

const LOGO_BOX_HEIGHT = '60px';

export default function PartnerLogos() {
  return (
    <Flex
      as="section"
      direction="column"
      gap={PROSE_STACK_GAP}
      bg="white"
      p={{ base: '4', md: '6' }}
    >
      <Heading as="h2" {...HEADING_STYLES.h2} mb="0">
        Onze verzekeraars en partners
      </Heading>
      <Text {...PARAGRAPH_STYLES.body}>
        Wij werken samen met onder meer deze verzekeraars en gevolmachtigd
        agenten.
      </Text>
      <Box
        as="ul"
        role="list"
        listStyleType="none"
        m="0"
        p="0"
        display="grid"
        gridTemplateColumns={{
          base: 'repeat(2, 1fr)',
          md: 'repeat(3, 1fr)',
          lg: 'repeat(4, 1fr)',
        }}
        gap={COMPONENT_SPACING.grid.sm}
      >
        {partners.map(({ src, name }) => (
          <Flex
            as="li"
            key={src}
            direction="column"
            align="center"
            justify="flex-start"
            gap="3"
            textAlign="center"
          >
            <Flex
              height={LOGO_BOX_HEIGHT}
              width="100%"
              align="center"
              justify="center"
            >
              <Image
                src={src}
                alt=""
                width={200}
                height={80}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </Flex>
            <Text {...PARAGRAPH_STYLES.small}>{name}</Text>
          </Flex>
        ))}
      </Box>
    </Flex>
  );
}
