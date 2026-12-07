import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static content site: classic SSG via generateStaticParams; Cache Components not needed.
  // Static export for Cloudflare Pages; security headers live in public/_headers.
  output: "export",
  poweredByHeader: false,
  // Builds on a busy dev machine exceeded the default 60s per page; nothing here is slow by itself.
  staticPageGenerationTimeout: 300,
  // Photos carry ?v=<mtime> (lib/images.ts) so replacing one busts the image cache.
  // No image server on a static host: lib/image-loader.ts serves pre-sized copies instead.
  images: { loader: "custom", loaderFile: "./lib/image-loader.ts", localPatterns: [{ pathname: "/photos/**" }, { pathname: "/**", search: "" }] },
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
