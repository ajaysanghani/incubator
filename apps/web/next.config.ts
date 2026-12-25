import type { NextConfig } from 'next';
import { OLD_COHORT_PATHS, STUDIO_PATH } from './lib/venture-studio/content';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
];

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['@incubator/core', '@incubator/notion'],
  // Demo mode and tests only; see lib/i2ii/demo-db.ts.
  serverExternalPackages: ['@electric-sql/pglite'],
  outputFileTracingExcludes: { '*': ['**/@electric-sql/**', '../../supabase/**'] },
  async redirects() {
    // Cohort pages moved from /venture-sasarjan-studio/logistics to /…/logistics-tamil-rajan.
    return Object.entries(OLD_COHORT_PATHS).map(([from, to]) => ({
      source: `${STUDIO_PATH}/${from}`,
      destination: `${STUDIO_PATH}/${to}`,
      permanent: true,
    }));
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default config;
