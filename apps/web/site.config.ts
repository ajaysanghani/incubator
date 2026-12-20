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
          { label: 'Directory', href: '/organizations' },
          { label: 'I2II: Idea to Income & Impact', href: '/i2ii' },
        ],
      },
    ],
  },
  introduction: {
    ctas: [{ label: 'Explore the directory', href: '/organizations', variant: 'primary' }],
  },
});
