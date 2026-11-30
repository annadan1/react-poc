import type { NextConfig } from 'next';

const repo = 'react-poc';
const isGithubPages = process.env.GITHUB_PAGES === 'true';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: isGithubPages ? `/${repo}` : undefined,
  assetPrefix: isGithubPages ? `/${repo}/` : undefined,
  images: {
    unoptimized: true,
  },
  reactCompiler: {
    compilationMode: 'annotation',
  },
  reactStrictMode: true,
};

export default nextConfig;
