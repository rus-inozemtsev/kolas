/**
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/output
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/reactCompiler
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopack
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/headers
 * @see https://nextjs.org/docs/app/guides/mdx
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/redirects
 */
import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactCompiler: true,
  redirects: async () => [
    { source: "/en", destination: "/", permanent: true },
    { source: "/en/:path*", destination: "/:path*", permanent: true },
    { source: "/about", destination: "/", permanent: true },
    {
      source: "/:locale(be|ru)/about",
      destination: "/:locale",
      permanent: true,
    },
  ],
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        {
          key: "Content-Security-Policy",
          value: "worker-src 'self'; manifest-src 'self'",
        },
      ],
    },
    {
      source: "/sw.js",
      headers: [{ key: "Cache-Control", value: "private, no-cache" }],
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

export default createMDX()(nextConfig);
