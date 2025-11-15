/** @type {import('next').NextConfig} */
const isCI = process.env.CI === 'true';

const nextConfig = {
  images: {
    domains: ['images.unsplash.com'],
  },
  experimental: {
    appDir: true,
  },
  output: 'standalone',
  // Skip prerendering on CI to avoid _404 build errors
  skipBuildPrerender: isCI,
};

export default nextConfig;
