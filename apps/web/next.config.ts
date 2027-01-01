import type { NextConfig } from 'next';
import { OLD_COHORT_SLUGS, OLD_STUDIO_PATH, STUDIO_PATH } from './lib/venture-studio/content';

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
    // These pages moved from /venture-sasarjan-studio, and cohort paths no longer name one expert.
    const cohorts = Object.entries(OLD_COHORT_SLUGS).flatMap(([from, to]) =>
      [OLD_STUDIO_PATH, STUDIO_PATH].map((base) => ({
        source: `${base}/${from}`,
        destination: `${STUDIO_PATH}/${to}`,
        permanent: true,
      })),
    );
    return [
      ...cohorts,
      {
        source: `${OLD_STUDIO_PATH}/:path*`,
        destination: `${STUDIO_PATH}/:path*`,
        permanent: true,
      },
    ];
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default config;
