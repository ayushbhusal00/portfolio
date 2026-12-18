import { withPayload } from '@payloadcms/next/withPayload';

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [75, 80, 90, 95],
    // Optimised images are cached for 30 days on the CDN.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'framerusercontent.com' },
      { protocol: 'https', hostname: 'ayushbhusal.com.np' },
      { protocol: 'https', hostname: 'www.ayushbhusal.com.np' },
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
    ],
  },

  experimental: {
    reactCompiler: false, // required for Payload
    optimizePackageImports: ['lucide-react', 'react-icons', '@phosphor-icons/react'],
  },

  // The site is a one-pager now: old index pages land on their section.
  async redirects() {
    return [
      { source: '/projects', destination: '/#work', permanent: true },
      { source: '/playground', destination: '/#playground', permanent: true },
      { source: '/about', destination: '/#about', permanent: true },
      // Gun Fight was replaced by the Devasura case study.
      { source: '/playground/docs-before-pixels', destination: '/projects/docs-before-pixels', permanent: true },
      { source: '/playground/gunfight', destination: '/playground/devasura', permanent: true },
      { source: '/playground/2', destination: '/playground/devasura', permanent: true },
    ];
  },

  async headers() {
    const longCache = 'public, max-age=86400, stale-while-revalidate=2592000';
    return [
      // Files in /public are not content-hashed: cache a day, serve stale while refreshing.
      {
        source: '/:file(.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|mp4|json|ico))',
        headers: [{ key: 'Cache-Control', value: longCache }],
      },
      // CMS media rarely changes once uploaded.
      {
        source: '/api/media/file/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=2592000' }],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

// Wrap config with Payload plugin
export default withPayload(nextConfig);
