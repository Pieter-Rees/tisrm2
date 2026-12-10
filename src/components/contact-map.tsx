'use client';

import { Box, Link, VStack } from '@chakra-ui/react';

import { CONTACT_INFO } from '@/constants/app';
import { SPACING_SCALE } from '@/constants/layout';

const { latitude, longitude } = CONTACT_INFO.address.coordinates;

// Half-spans around the office. The embed fits the whole box inside the frame,
// so the latitude span is what sets the zoom: roughly street level.
const longitudeDelta = 0.0025;
const latitudeDelta = 0.0012;

const boundingBox = [
  longitude - longitudeDelta,
  latitude - latitudeDelta,
  longitude + longitudeDelta,
  latitude + latitudeDelta,
]
  .map((value) => value.toFixed(5))
  .join(',');

const embedSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${boundingBox}&layer=mapnik&marker=${latitude},${longitude}`;

const openStreetMapHref = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=18/${latitude}/${longitude}`;

export default function ContactMap() {
  return (
    <VStack alignItems="start" gap={SPACING_SCALE.xs} width="full">
      <Box
        width="full"
        height={{ base: '240px', md: '360px' }}
        borderRadius="xl"
        boxShadow="md"
        overflow="hidden"
      >
        <iframe
          src={embedSrc}
          title="Kaart met de locatie van TIS Risk Managers aan de Muiderstraat 1 in Amsterdam"
          loading="lazy"
          style={{ display: 'block', width: '100%', height: '100%', border: 0 }}
        />
      </Box>
      <Link
        href={openStreetMapHref}
        target="_blank"
        rel="noopener noreferrer"
        fontSize="sm"
        color="text.accent"
        textDecoration="underline"
        textUnderlineOffset="3px"
      >
        Bekijk op OpenStreetMap
      </Link>
    </VStack>
  );
}
