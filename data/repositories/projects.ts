import "server-only";
import { cache } from "react";
import { ApiError, getApiBaseUrl } from "@/data/http/client";
import { fetchProjectPage, fetchHashtagPage, fetchProjectDetail, type ProjectPageQuery, type ProjectDetailDto } from "@/data/datasources/projects";
import type { PageResponse } from "@/types/api";
import type { Project, Hashtag, ProjectDetail } from "@/types/projects";

function resolveMediaUrl(value: string | null | undefined) {
  if (!value?.trim()) return null;
  const url = new URL(value, `${getApiBaseUrl()}/`);
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Invalid project media URL");
  return url.href;
}

function resolveProjectUrl(value: string | null | undefined): string | null {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol === "http:" || url.protocol === "https:") return url.href;
  } catch {
    return null;
  }
  return null;
}

function validatePage<T>(result: PageResponse<T>, page: number) {
  if (!Array.isArray(result.content) || typeof result.hasNext !== "boolean" || result.page !== page) {
    throw new Error("Invalid page response");
  }
  if (result.hasNext && result.content.length === 0) throw new Error("Empty page with hasNext=true");
}

export async function getProjectPage(query: ProjectPageQuery = {}): Promise<PageResponse<Project>> {
  const result = await fetchProjectPage(query);
  validatePage(result, query.page ?? 0);
  const content = result.content.map((project): Project => {
    if (typeof project.id !== "string" || typeof project.title !== "string" ||
        typeof project.designerId !== "string" || typeof project.designerName !== "string" ||
        typeof project.designerEnglishName !== "string" ||
        !["VISUAL", "INDUSTRIAL", "DS"].includes(project.type)) {
      throw new Error("Invalid project summary");
    }
    let thumbnailUrl: string | null = null;
    if (project.thumbnailUrl) {
      const url = new URL(project.thumbnailUrl, `${getApiBaseUrl()}/`);
      if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Invalid thumbnail URL");
      thumbnailUrl = url.href;
    }
    return { id: project.id, title: project.title, designerId: project.designerId,
      designerName: project.designerName, designerEnglishName: project.designerEnglishName,
      type: project.type, thumbnailUrl };
  });
  return { ...result, content };
}

export async function getProjectHashtags(page = 0): Promise<PageResponse<Hashtag>> {
  const result = await fetchHashtagPage(page);
  validatePage(result, page);
  for (const tag of result.content) {
    if (typeof tag.id !== "string" || typeof tag.name !== "string") throw new Error("Invalid hashtag");
  }
  return result;
}

export const getProjectDetail = cache(async (id: string): Promise<ProjectDetail | null> => {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return null;
  let detail: ProjectDetailDto;
  try {
    detail = await fetchProjectDetail(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
  if (typeof detail.id !== "string" || typeof detail.title !== "string" || typeof detail.content !== "string" ||
      !["VISUAL", "INDUSTRIAL", "DS"].includes(detail.type) ||
      !detail.designer || typeof detail.designer.id !== "string" ||
      typeof detail.designer.name !== "string" || typeof detail.designer.englishName !== "string" ||
      !Array.isArray(detail.designer.icons) || !Array.isArray(detail.files) || !Array.isArray(detail.hashtags)) {
    throw new Error("Invalid project detail response");
  }
  const icon = detail.designer.icons.find(icon => icon.type === "BLACK")
    ?? detail.designer.icons.find(icon => icon.type === "HOVERED");
  const files = detail.files.map(file => {
    if (typeof file.id !== "string" || !Number.isSafeInteger(file.priority) || file.priority < 0 ||
        (file.fileType !== "IMAGE" && file.fileType !== "VIDEO")) throw new Error("Invalid project file");
    const url = resolveMediaUrl(file.url);
    if (!url) throw new Error("Missing project file URL");
    let embedUrl: string | null = null;
    if (file.fileType === "VIDEO" && file.embedUrl) {
      const embed = new URL(file.embedUrl);
      if (embed.protocol === "https:" && embed.hostname === "www.youtube.com" &&
          /^\/embed\/[A-Za-z0-9_-]{11}$/.test(embed.pathname)) embedUrl = embed.href;
    }
    return { id: file.id, fileType: file.fileType, priority: file.priority, url, embedUrl };
  }).sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id));
  return {
    id: detail.id, title: detail.title, type: detail.type, content: detail.content,
    url: resolveProjectUrl(detail.url),
    designer: { id: detail.designer.id, name: detail.designer.name, englishName: detail.designer.englishName,
      image: resolveMediaUrl(icon?.url) },
    hashtags: detail.hashtags.map(tag => {
      if (typeof tag.hashtagId !== "string" || typeof tag.hashtagName !== "string") throw new Error("Invalid project hashtag");
      return { id: tag.hashtagId, name: tag.hashtagName };
    }),
    files,
    boothImageUrl: resolveMediaUrl(detail.boothImageUrl),
  };
});
