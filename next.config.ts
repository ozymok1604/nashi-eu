import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Fully static site: `next build` emits plain HTML/CSS/JS into `out/`.
  output: 'export',
  // Emit /provider/<id>/index.html so every static host serves direct links.
  trailingSlash: true,
  // No image optimization server in a static export; photos are served as-is from /public.
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
