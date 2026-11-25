import type { NextConfig } from 'next';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const nextConfig: NextConfig = {
  // Keep the file watcher on this repo. A package-lock in the home directory
  // otherwise makes Turbopack treat the whole home folder as the workspace.
  turbopack: {
    root: path.dirname(fileURLToPath(import.meta.url)),
  },
  // /provider/<id>/ keeps working on Vercel the same way the old static export did.
  trailingSlash: true,
  // Photos are served as uploaded (local /public or Supabase Storage). No image optimizer.
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
