import type { NextConfig } from "next";

const nextConfig: NextConfig = {
   output: 'export',
   images: {
    unoptimized: true,
    // loader: 'default',
   }
};

export default nextConfig;
