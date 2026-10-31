import type { PageResponse } from "@/types/api";
import "server-only";
import { cache } from "react";
import { ApiError, getApiBaseUrl } from "@/data/http/client";
import {
  fetchDesignerDetail,
  fetchDesignerPage,
  type DesignerDetailDto,
  type DesignerPageQuery,
} from "@/data/datasources/designers";
import type { Designer, DesignerProfile } from "@/types/designers";

function resolveImageUrl(url: string | null | undefined) {
  const value = url?.trim();
  if (!value) return undefined;
  const resolved = new URL(value, `${getApiBaseUrl()}/`);
  if (resolved.protocol !== "https:" && resolved.protocol !== "http:") {
    throw new Error("Invalid image URL protocol");
  }
  return resolved.href;
}

export async function getDesignerPage(
  query: DesignerPageQuery = {},
): Promise<PageResponse<Designer>> {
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

function mapContact(
  contact: DesignerDetailDto["contacts"][number],
): DesignerProfile["contacts"][number] {
  const content = contact.content.trim();
  const label = contact.type === "PHONE"
    ? content.replace(/^(\d{3})(\d{4})(\d{4})$/, "$1-$2-$3")
    : content;
  let href = contact.url?.trim() || undefined;
  if (!href) {
    if (contact.type === "EMAIL") href = `mailto:${label}`;
    if (contact.type === "PHONE") href = `tel:${label}`;
    if (contact.type === "INSTAGRAM") {
      href = /^https?:\/\//i.test(label)
        ? label
        : `https://www.instagram.com/${encodeURIComponent(label.replace(/^@/, ""))}/`;
    }
    if (contact.type === "ETC" && /^https?:\/\//i.test(label)) href = label;
  }
  if (href && !/^(https?:\/\/|mailto:|tel:)/i.test(href)) href = undefined;
  return { id: contact.id, type: contact.type, label, href };
}

export const getDesignerDetail = cache(async (id: string): Promise<DesignerProfile | null> => {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return null;
  }
  let detail: DesignerDetailDto;
  try {
    detail = await fetchDesignerDetail(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
  if (!Array.isArray(detail.projects) || !Array.isArray(detail.contacts) || !Array.isArray(detail.icons)) {
    throw new Error("Invalid designer detail response");
  }
  const image = resolveImageUrl(detail.icons.find((icon) => icon.type === "BLACK")?.url);
  const hoverImage = resolveImageUrl(detail.icons.find((icon) => icon.type === "HOVERED")?.url);
  return {
    id: detail.id,
    name: detail.name,
    englishName: detail.englishName,
    major: detail.majorType,
    image: image ?? hoverImage ?? "/images/designers/identity-placeholder.png",
    hoverImage: image ? hoverImage : undefined,
    description: detail.description,
    contacts: detail.contacts.filter((contact) => contact.content.trim()).map(mapContact),
    projects: detail.projects.map((project) => ({
      id: project.id,
      title: project.title,
      thumbnail: resolveImageUrl(project.thumbnailUrl),
    })),
    boothPhotos: detail.projects.flatMap((project) => {
      const url = resolveImageUrl(project.boothImageUrl);
      return url ? [{ projectId: project.id, title: project.title, url }] : [];
    }),
  };
});
