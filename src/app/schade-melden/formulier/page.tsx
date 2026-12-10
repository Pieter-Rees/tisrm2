import { WebPageJsonLdLayout } from '@/components/seo/WebPageJsonLdLayout';
import { buildPageMetadata } from '@/lib/seo/buildPageMetadata';
import { PAGE_META } from '@/lib/seo/pageMeta';

import SchadeFormulierContent from './SchadeFormulierContent';

export const metadata = buildPageMetadata(PAGE_META.damageReportForm);

export default function SchadeFormulier() {
  return (
    <WebPageJsonLdLayout pageKey="damageReportForm" withBreadcrumbs>
      <SchadeFormulierContent />
    </WebPageJsonLdLayout>
  );
}
