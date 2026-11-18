import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

const localDevHosts = Object.values(networkInterfaces()).flatMap(interfaces =>
  (interfaces ?? []).filter(network => network.family === "IPv4" && !network.internal).map(network => network.address),
);

const cdnBaseUrl = process.env.CDN_URL?.trim();
if (!cdnBaseUrl) throw new Error("CDN_URL is required");
const cdnPattern = new URL(cdnBaseUrl);
if (!["https:", "http:"].includes(cdnPattern.protocol) ||
    cdnPattern.username || cdnPattern.password || cdnPattern.search || cdnPattern.hash ||
    cdnPattern.hostname.includes("*") || cdnPattern.pathname.includes("*")) {
  throw new Error("CDN_URL must be an HTTP(S) base URL without credentials, query, fragment or wildcards");
}
cdnPattern.pathname = `${cdnPattern.pathname.replace(/\/+$/, "")}/**`;

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: localDevHosts,
  images: {
    remotePatterns: [cdnPattern],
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
