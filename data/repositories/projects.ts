import "server-only";
import { getApiBaseUrl } from "@/data/http/client";
import { fetchProjectPage, fetchHashtagPage, type ProjectPageQuery } from "@/data/datasources/projects";
import type { PageResponse } from "@/types/api";
import type { Project, Hashtag } from "@/types/projects";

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
