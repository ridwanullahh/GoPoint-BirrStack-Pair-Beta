// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
// GoPoint — CF Pages zero-worker static export of the Next.js frontend.
// The browser talks directly to the BirrStack pair backend (API_BASE injected
// at build time via public/app-config.js — see scripts/build-pages.mjs).

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
