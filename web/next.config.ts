/**
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/output
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/reactCompiler
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopack
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/headers
 */
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactCompiler: true,
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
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
