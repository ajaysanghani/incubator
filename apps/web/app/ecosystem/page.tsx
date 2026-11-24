import type { Metadata } from 'next';
import Link from 'next/link';
import { IntroductionPage, introductionMetadata } from '@sasarjan/web-core';
import { site } from '@/site.config';

export const metadata: Metadata = {
  ...introductionMetadata,
  alternates: { canonical: '/ecosystem' },
};

export default function EcosystemPage() {
  return <IntroductionPage site={site} linkComponent={Link} />;
}
