/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
    domains: ['images.unsplash.com'],
  },
  // Render configuration - moved from experimental
  serverExternalPackages: ['mongoose'],
};

export default nextConfig;
