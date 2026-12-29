/**
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/output
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/reactCompiler
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopack
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/headers
 * @see https://nextjs.org/docs/app/guides/static-exports
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/pageExtensions
 * @see https://nextjs.org/docs/app/guides/mdx
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/redirects
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/rewrites
 */
import { join } from "node:path";
import createMDX from "@next/mdx";
import type { NextConfig } from "next";

/** Settings that the website and the board inside the Mac app share. */
const common: NextConfig = {
  reactCompiler: true,
  turbopack: {
    root: join(import.meta.dirname, ".."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

/** Settings of the website. */
const website: NextConfig = {
  ...common,
  output: "standalone",
  rewrites: async () => [
    {
      source: "/stats/:path(script.js|api/send)",
      destination: "http://umami-web:3000/:path",
    },
  ],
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
};

/** Settings of the board inside the Mac app: static files made from the pages with their own extension. */
const board: NextConfig = {
  ...common,
  output: "export",
  distDir: "board",
  pageExtensions: ["app.tsx"],
  typescript: { ignoreBuildErrors: true },
};

export default createMDX()(
  process.env.KOLAS_TARGET === "board" ? board : website,
);
