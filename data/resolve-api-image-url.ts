import "server-only";
import { getApiBaseUrl } from "@/data/http/client";
import { resolveImageUrl } from "@/lib/image-url";

export function resolveApiImageUrl(value: string | null | undefined) {
  return resolveImageUrl(value, {
    cdn: process.env.CDN_URL,
    preprocess: process.env.CDN_PREPROCESS_URL === "true",
    getFallbackBase: getApiBaseUrl,
  });
}
