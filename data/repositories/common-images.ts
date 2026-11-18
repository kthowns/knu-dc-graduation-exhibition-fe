import "server-only";
import { resolveApiImageUrl } from "@/data/resolve-api-image-url";
import { fetchCommonImagePage } from "@/data/datasources/common-images";
import type { BehindImage, CommonImageType } from "@/types/behind";

export async function getCommonImages(type: CommonImageType): Promise<BehindImage[]> {
  const images: BehindImage[] = [];
  let page = 0;
  while (true) {
    const result = await fetchCommonImagePage(type, page);
    if (!Array.isArray(result.content) || typeof result.hasNext !== "boolean" || result.page !== page) {
      throw new Error("Invalid common images page");
    }
    for (const image of result.content) {
      if (typeof image.id !== "string" || typeof image.name !== "string" ||
          typeof image.url !== "string" || !image.url.trim() || image.type !== type ||
          !Number.isSafeInteger(image.priority)) {
        throw new Error("Invalid common image");
      }
      const url = resolveApiImageUrl(image.url);
      if (!url) throw new Error("Missing common image URL");
      images.push({ id: image.id, name: image.name, url, type, priority: image.priority });
    }
    if (!result.hasNext) break;
    if (result.content.length === 0) throw new Error("Empty common images page with hasNext=true");
    page += 1;
  }
  return images.sort((first, second) => first.priority - second.priority);
}
