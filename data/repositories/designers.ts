import type { PageResponse } from "@/types/api";
import "server-only";
import { getApiBaseUrl } from "@/data/http/client";
import {
  fetchDesignerPage,
  type DesignerPageQuery,
} from "@/data/datasources/designers";
import type { Designer } from "@/types/designers";

export async function getDesignerPage(
  query: DesignerPageQuery = {},
): Promise<PageResponse<Designer>> {
  const apiBaseUrl = getApiBaseUrl();
  const resolveImageUrl = (url: string | undefined) =>
    url ? new URL(url, `${apiBaseUrl}/`).href : undefined;
  const designers: Designer[] = [];
  const result = await fetchDesignerPage(query);
  if (!Array.isArray(result.content) || typeof result.hasNext !== "boolean")
    throw new Error("Invalid designers page response");
  if (!Number.isSafeInteger(result.page) || result.page !== (query.page ?? 0))
    throw new Error("Unexpected designers page");
  if (result.hasNext && result.content.length === 0)
    throw new Error("Empty designers page with hasNext=true");
  for (const designer of result.content) {
    const validNames =
      typeof designer.name === "string" &&
      typeof designer.englishName === "string";
    const validMajor =
      designer.majorType === "VISUAL" || designer.majorType === "INDUSTRIAL";
    if (
      typeof designer.id !== "string" ||
      !validNames ||
      !validMajor ||
      !Array.isArray(designer.icons)
    ) {
      throw new Error("Invalid designer summary response");
    }
    const black = resolveImageUrl(
      designer.icons.find((icon) => icon.type === "BLACK")?.url,
    );
    const hovered = resolveImageUrl(
      designer.icons.find((icon) => icon.type === "HOVERED")?.url,
    );
    designers.push({
      id: designer.id,
      name: designer.name,
      englishName: designer.englishName,
      major: designer.majorType,
      image: black ?? hovered ?? "/images/designers/identity-placeholder.png",
      hoverImage: black ? hovered : undefined,
    });
  }
  return { ...result, content: designers };
}
