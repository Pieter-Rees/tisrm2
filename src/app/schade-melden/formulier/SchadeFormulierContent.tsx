'use client';

import { Box, Flex, Text } from '@chakra-ui/react';

import Breadcrumb from '@/components/breadcrumb';
import { ContentLink, PageCta } from '@/components/content';
import { UnifiedLayout } from '@/components/layout';
import { CONTACT_INFO, NAVIGATION_ROUTES } from '@/constants/app';
import {
  PARAGRAPH_STYLES,
  PROSE_STACK_GAP,
  SECTION_SPACING,
} from '@/constants/typography';
import { PAGE_META } from '@/lib/seo/pageMeta';

import DamageForm from './DamageForm';

export default function SchadeFormulierContent() {
  return (
    <UnifiedLayout
      title={PAGE_META.damageReportForm.heading}
      breadcrumb={<Breadcrumb />}
    >
      <Flex direction="column" gap={SECTION_SPACING.medium}>
        <Box as="section">
          <DamageForm />
        </Box>

        <Flex as="section" direction="column" gap={PROSE_STACK_GAP}>
          <Text {...PARAGRAPH_STYLES.body}>
            Wilt u eerst weten wat u na een schade het beste kunt doen en welke
            gegevens wij nodig hebben?
          </Text>
          <ContentLink
            href={NAVIGATION_ROUTES.damageReport}
            label="Lees hoe schade melden werkt"
          />
        </Flex>

        <PageCta
          title="Liever telefonisch of per mail melden?"
          text={`Bel onze schadeafdeling via ${CONTACT_INFO.phone} of stuur uw schademelding naar ${CONTACT_INFO.damageEmail}.`}
          actionLabel="Neem contact op"
          actionHref={NAVIGATION_ROUTES.contact}
        />
      </Flex>
    </UnifiedLayout>
  );
}
