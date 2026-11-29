import type { NextConfig } from "next";


const nextConfig: NextConfig = {
  /* Next.js configuration options */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
    // devIndicators: false,
  experimental: {
    serverActions: {
      // Body raised to 10mb because equipment images upload through a Server Action.
      bodySizeLimit: "10mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};






export default nextConfig;
