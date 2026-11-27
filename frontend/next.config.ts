import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: process.env.LABLENS_DOCKER_BUILD === '1' ? 'standalone' : undefined,
  outputFileTracingRoot: process.cwd(),
  turbopack: { root: process.cwd() },
};

export default nextConfig;
