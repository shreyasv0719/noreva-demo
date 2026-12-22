import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack(config) {
    // The existing Tailwind loader also needs to run in Webpack builds.
    config.module.rules.unshift({
      test: /globals\.css$/,
      enforce: "pre",
      use: ["@tailwindcss/turbopack"],
    });
    return config;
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
