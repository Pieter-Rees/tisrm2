'use client';

import { Box, Flex } from '@chakra-ui/react';

import Breadcrumb from '@/components/breadcrumb';
import { ContentBlocks, PageCta } from '@/components/content';
import { UnifiedLayout } from '@/components/layout';
import PageHero from '@/components/page-hero';
import { NAVIGATION_ROUTES } from '@/constants/app';
import { SECTION_SPACING } from '@/constants/typography';
import { PAGE_META } from '@/lib/seo/pageMeta';
import type { ContentBlock } from '@/types/content';

const INTRO_LEAD =
  'ICT-bedrijven hebben te maken met specifieke risico’s. Een fout in software, problemen met digitale systemen of een cyberincident kan grote financiële gevolgen hebben voor uw onderneming en opdrachtgevers.';

const blocks: readonly ContentBlock[] = [
  {
    kind: 'paragraph',
    variant: 'lead',
    text: INTRO_LEAD,
  },
  {
    kind: 'paragraph',
    text: 'TIS Risk Managers biedt gespecialiseerde verzekeringsmogelijkheden voor onder andere softwareontwikkelaars, IT-consultants, systeembeheerders en andere technologiebedrijven.',
  },
  {
    kind: 'paragraph',
    text: 'Ook voor ondernemingen die werken met Artificial Intelligence (AI) of internationaal actief zijn, kunnen wij passende verzekeringsoplossingen aanbieden.',
  },

  {
    kind: 'heading',
    level: 2,
    text: 'Welke verzekeringen zijn belangrijk voor ICT-bedrijven?',
  },
  {
    kind: 'paragraph',
    text: 'Afhankelijk van uw werkzaamheden kunnen verschillende verzekeringen relevant zijn.',
  },
  {
    kind: 'table',
    columns: ['Verzekering', 'Waarvoor?'],
    rows: [
      [
        'Beroepsaansprakelijkheid (BAV)',
        'Financiële schade bij opdrachtgevers door fouten in software, advies, implementatie of IT-dienstverlening.',
      ],
      [
        'Cyberverzekering',
        'Bepaalde kosten en financiële gevolgen van cyberincidenten, zoals datalekken, systeemherstel en bedrijfsstilstand.',
      ],
      [
        'Bedrijfsaansprakelijkheid (AVB)',
        'Aansprakelijkheid voor schade aan personen of zaken.',
      ],
      [
        'Elektronica- en computerverzekering',
        'Materiële schade aan verzekerde computers, servers en andere apparatuur.',
      ],
    ],
  },
  {
    kind: 'paragraph',
    text: 'De dekkingen kunnen afzonderlijk of binnen een gespecialiseerd verzekeringspakket worden aangeboden. Welke mogelijkheden beschikbaar zijn, hangt af van uw bedrijfsactiviteiten en de verzekeraar.',
  },

  {
    kind: 'heading',
    level: 3,
    text: 'ICT-verzekeringen en Artificial Intelligence (AI)',
  },
  {
    kind: 'paragraph',
    text: 'Steeds meer ICT-bedrijven maken gebruik van AI bij softwareontwikkeling, automatisering en digitale dienstverlening.',
  },
  {
    kind: 'paragraph',
    text: 'Bij veel ICT- en cyberverzekeringen gelden specifieke beperkingen of uitsluitingen voor werkzaamheden met AI. Het is daarom belangrijk om te controleren of het gebruik, de ontwikkeling of de integratie van AI daadwerkelijk binnen de verzekerde activiteiten valt.',
  },
  {
    kind: 'paragraph',
    text: 'TIS Risk Managers beschikt over mogelijkheden om ook ondernemingen met AI-gerelateerde werkzaamheden te verzekeren.',
  },

  {
    kind: 'heading',
    level: 2,
    text: 'Internationale dekking, inclusief USA en Canada',
  },
  {
    kind: 'paragraph',
    text: 'Levert u software of ICT-diensten aan buitenlandse opdrachtgevers? Dan moet uw verzekering aansluiten op uw internationale werkzaamheden.',
  },
  {
    kind: 'paragraph',
    text: 'Bij veel verzekeringen gelden beperkingen voor aanspraken vanuit de Verenigde Staten en Canada. Via gespecialiseerde verzekeraars kunnen wij ook dekking voor USA en Canada aanbieden. De mogelijkheden zijn afhankelijk van uw werkzaamheden en contractuele verplichtingen.',
  },

  { kind: 'heading', level: 2, text: 'Verzekeringsadvies voor ICT & Cyber' },
  {
    kind: 'paragraph',
    text: 'Geen ICT-bedrijf is hetzelfde. De risico’s van een softwareontwikkelaar verschillen van die van een IT-consultant of een onderneming die AI-oplossingen ontwikkelt.',
  },
  {
    kind: 'paragraph',
    text: 'Bij TIS Risk Managers kijken wij naar uw werkzaamheden, contractuele aansprakelijkheid en internationale activiteiten. Vervolgens vergelijken wij de beschikbare verzekeringsmogelijkheden, met aandacht voor passende dekkingen, scherpe premies en duidelijke polisvoorwaarden.',
  },
];

export default function IctCyber() {
  return (
    <>
      <PageHero
        title={PAGE_META.ictCyber.heading}
        description={INTRO_LEAD}
        image="/images/ict-cyber-servers-in-datacenter.jpg"
        ctaLabel="Offerte aanvragen"
        ctaHref={NAVIGATION_ROUTES.quote}
      />

      <UnifiedLayout breadcrumb={<Breadcrumb />}>
        <Flex direction="column" gap={SECTION_SPACING.medium}>
          <Box as="section">
            <ContentBlocks blocks={blocks} />
          </Box>

          <PageCta
            title="Wilt u weten welke verzekeringen aansluiten bij uw ICT-onderneming?"
            text="Bel 020 636 8191 of mail naar info@tisrm.nl."
            actionLabel="Neem contact met ons op"
            actionHref={NAVIGATION_ROUTES.contact}
          />
        </Flex>
      </UnifiedLayout>
    </>
  );
}
