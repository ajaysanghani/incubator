import { SiteShell } from '@/components/SiteShell';

// /ecosystem already shows the tagline and introduction, so the shared footer is condensed here.
export default function EcosystemLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell condensedFooter>{children}</SiteShell>;
}
