import type { MetadataRoute } from "next";
import { connection } from "next/server";

const siteUrl = "https://kjdc2026.com";

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
