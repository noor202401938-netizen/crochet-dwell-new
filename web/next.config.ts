import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ['three', '@react-three/fiber', '@react-three/drei'],
  images: {
    // Serve modern formats; Next negotiates AVIF → WebP → original per browser.
    formats: ['image/avif', 'image/webp'],
  },
  // Force the CDN cache header to survive to Vercel's edge. Next strips
  // s-maxage from dynamic route handlers (they read params/searchParams),
  // collapsing it to bare `public`; setting it here applies at the edge regardless.
  async headers() {
    return [
      {
        source: '/api/products/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, s-maxage=60, stale-while-revalidate=30' },
        ],
      },
    ];
  },
};

export default nextConfig;
