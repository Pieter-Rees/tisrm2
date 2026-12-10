import { WebPageJsonLdLayout } from '@/components/seo/WebPageJsonLdLayout';
import { buildPageMetadata } from '@/lib/seo/buildPageMetadata';
import { PAGE_META } from '@/lib/seo/pageMeta';

import SchadeMeldenContent from './SchadeMeldenContent';

export const metadata = buildPageMetadata(PAGE_META.damageReport);

export default function SchadeMelden() {
  return (
    <WebPageJsonLdLayout pageKey="damageReport" withBreadcrumbs>
      <SchadeMeldenContent />
    </WebPageJsonLdLayout>
  );
}
