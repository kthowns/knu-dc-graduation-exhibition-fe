import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

const localDevHosts = Object.values(networkInterfaces()).flatMap(interfaces =>
  (interfaces ?? []).filter(network => network.family === "IPv4" && !network.internal).map(network => network.address),
);

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: localDevHosts,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "kjdc2026.com",
        port: "",
        pathname: "/api/images/**",
        search: "",
      },
    ],
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
