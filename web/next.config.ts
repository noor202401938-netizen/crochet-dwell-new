import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ['three', '@react-three/fiber', '@react-three/drei'],
  images: {
    // Serve modern formats; Next negotiates AVIF → WebP → original per browser.
    formats: ['image/avif', 'image/webp'],
  },
};

export default nextConfig;
