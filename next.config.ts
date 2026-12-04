import type { NextConfig } from 'next';
import { resolveInternalApiOrigin } from './src/config/internal-api-origin';

// Private, server-only. Never a NEXT_PUBLIC_* variable: the browser only knows `/api/v1`.
// `rewrites()` runs once per `next dev` start and once per `next build`; the destination is
// frozen in `.next/routes-manifest.json`, so `next start` does not read the variable again.
const internalApiOrigin = resolveInternalApiOrigin(process.env.INTERNAL_API_ORIGIN);

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // `next dev` would otherwise append generated blocks to the curated AGENTS.md.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  // Local stand-in for Caddy, which sends `/api/v1` to Express and the rest to Next.js in
  // production. A fixed loopback destination only: no Route Handlers and no user-driven targets.
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination: `${internalApiOrigin}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
