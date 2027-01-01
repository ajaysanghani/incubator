import 'server-only';
import { defineSiteConfig } from '@sasarjan/web-core/config';

export const site = defineSiteConfig({
  siteId: 'incubator',
  footer: {
    siteLinks: [
      {
        heading: 'Incubator.in',
        links: [
          { label: 'Home', href: '/' },
          { label: 'I2II: Idea to Income & Impact', href: '/i2ii' },
          { label: 'Idea Bank', href: '/ideabank' },
          { label: 'Bharat SaSarjan', href: '/bharat-sasarjan' },
        ],
      },
    ],
  },
  introduction: {
    ctas: [{ label: 'Start with I2II', href: '/i2ii', variant: 'primary' }],
  },
});
