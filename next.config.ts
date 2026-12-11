import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    // Build from scratch on every deploy. Vercel restores .next/cache between
    // builds, and a production deploy once served new pages with the previous
    // deploy's stylesheet; skipping Turbopack's build cache rules that out.
    turbopackFileSystemCacheForBuild: false,
  },
};

export default nextConfig;
