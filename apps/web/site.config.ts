import 'server-only';
import { defineSiteConfig } from '@sasarjan/web-core/config';

/**
 * Shared SaSarjan footer and /ecosystem page settings.
 *
 * Where to change Incubator.in's own footer content:
 * - links and tagline: here
 * - WhatsApp invite line: here, with `labels: { communityText: '…' }` (the family's line until then)
 * - consent statement: `components/SiteFooter.tsx`
 * The design, family logos, Bharat SaSarjan banner and WhatsApp link come from web-core.
 *
 * Server code only: `@sasarjan/web-core/config` bundles zod.
 */
export const site = defineSiteConfig({
  siteId: 'incubator',
  footer: {
    // Beside the logo, six at most. More links can go in `siteLinks`, which folds them under "More".
    mainLinks: [
      { label: 'Home', href: '/' },
      { label: 'I2II: Idea to Income & Impact', href: '/i2ii' },
      { label: 'Idea Bank', href: '/ideabank' },
      { label: 'Bharat SaSarjan', href: '/bharat-sasarjan' },
    ],
  },
  // The line under this site's logo in the footer. The other six taglines come from web-core.
  ecosystem: {
    overrides: { incubator: { tagline: 'ideas to income and impact' } },
  },
  introduction: {
    ctas: [{ label: 'Start with I2II', href: '/i2ii', variant: 'primary' }],
  },
});
