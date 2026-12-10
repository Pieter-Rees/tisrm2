'use client';

import { SPACING_PATTERNS } from '@/constants/layout';
import { contactInfo } from '@/data/general';
import {
  outlineButtonStyles,
  primaryButtonStyles,
} from '@/styles/components/button.styles';
import type { ContactInfoProps } from '@/types/components';
import {
  Box,
  Button,
  Flex,
  HStack,
  SimpleGrid,
  Text,
  VStack,
} from '@chakra-ui/react';
import Link from 'next/link';
import { BsLinkedin } from 'react-icons/bs';

const contactButtons = [
  {
    href: contactInfo.phoneHref,
    label: contactInfo.phone,
    external: false,
    ariaLabel: undefined,
  },
  {
    href: 'mailto:info@tisrm.nl',
    label: 'info@tisrm.nl',
    external: false,
    ariaLabel: undefined,
  },
  {
    href: contactInfo.social.linkedIn,
    label: <BsLinkedin size="24" aria-hidden="true" />,
    external: true,
    ariaLabel: 'LinkedIn',
  },
] as const;

export default function ContactInfo({
  buttonVariant = 'solid',
}: ContactInfoProps) {
  return (
    <>
      <SimpleGrid
        columns={{ base: 1, lg: 2 }}
        gap={SPACING_PATTERNS.page.section}
      >
        <Box>
          <VStack alignItems="start" gap={SPACING_PATTERNS.navigation.item}>
            <Text color="text.primary">{contactInfo.address.street}</Text>
            <Text color="text.primary">{contactInfo.email}</Text>
            <Text color="text.primary">{contactInfo.address.city}</Text>
          </VStack>
        </Box>
        <Box>
          <VStack alignItems="start" gap={SPACING_PATTERNS.navigation.item}>
            <Text color="text.primary">{contactInfo.postalBox.box}</Text>
            <Text color="text.primary">{contactInfo.postalBox.postalCode}</Text>
            <Text color="text.primary">{contactInfo.postalBox.city}</Text>
          </VStack>
        </Box>
      </SimpleGrid>

      <Flex justifyContent="start" mt={SPACING_PATTERNS.page.section}>
        <HStack alignItems="start" gap={SPACING_PATTERNS.navigation.item}>
          {contactButtons.map(({ href, label, external, ariaLabel }) => (
            <Button
              key={href}
              asChild
              variant={buttonVariant === 'solid' ? 'solid' : 'outline'}
              minW="10"
              minH="10"
              {...(buttonVariant === 'solid' ?
                primaryButtonStyles
              : outlineButtonStyles)}
            >
              <Link
                href={href as any}
                aria-label={ariaLabel}
                {...(external && {
                  target: '_blank',
                  rel: 'noopener noreferrer',
                })}
              >
                {label}
              </Link>
            </Button>
          ))}
        </HStack>
      </Flex>
    </>
  );
}
