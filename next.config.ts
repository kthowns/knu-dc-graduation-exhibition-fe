import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

const localDevHosts = Object.values(networkInterfaces()).flatMap(interfaces =>
  (interfaces ?? []).filter(network => network.family === "IPv4" && !network.internal).map(network => network.address),
);

const apiBaseUrl = process.env.API_BASE_URL?.trim();
const cdnBaseUrl = process.env.CDN_URL?.trim();
const cdnPattern = cdnBaseUrl ? new URL(cdnBaseUrl) : null;
if (cdnPattern) {
  if (!["https:", "http:"].includes(cdnPattern.protocol) ||
      cdnPattern.username || cdnPattern.password || cdnPattern.search || cdnPattern.hash ||
      cdnPattern.hostname.includes("*") || cdnPattern.pathname.includes("*")) {
    throw new Error("CDN_URL must be an HTTP(S) base URL without credentials, query, fragment or wildcards");
  }
  cdnPattern.pathname = `${cdnPattern.pathname.replace(/\/+$/, "")}/**`;
}
const localApiUrl = (() => {
  if (process.env.NODE_ENV !== "development" || !apiBaseUrl) return null;
  try {
    const url = new URL(apiBaseUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!["localhost", "127.0.0.1", "::1", "[::1]"].includes(url.hostname)) return null;
    return url;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: localDevHosts,
  images: {
    dangerouslyAllowLocalIP: localApiUrl !== null,
    remotePatterns: [
      ...(cdnPattern ? [cdnPattern] : []),
      ...(localApiUrl ? [{
        protocol: localApiUrl.protocol.slice(0, -1) as "http" | "https",
        hostname: localApiUrl.hostname,
        port: localApiUrl.port,
        pathname: "/api/images/**",
        search: "",
      }] : []),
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
