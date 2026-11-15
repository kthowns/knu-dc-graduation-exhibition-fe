import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getMaintenanceSettings, isPageOpen } from "@/lib/maintenance";

const siteUrl = "https://kjdc2026.com";
const publicPagePaths = ["/", "/home", "/about", "/designers", "/projects", "/behind", "/welcome"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const settings = getMaintenanceSettings();
  return publicPagePaths
    .filter((path) => path === "/welcome" || isPageOpen(path, settings))
    .map((path) => ({
      url: new URL(path, siteUrl).toString(),
    }));
}
