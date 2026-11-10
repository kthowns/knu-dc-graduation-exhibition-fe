import "server-only";
import { getApiData } from "@/data/http/client";
import type { PageResponse } from "@/types/api";
import type { Project, ProjectType, Hashtag } from "@/types/projects";
import type { ProjectFile } from "@/types/projects";
import type { DesignerDto } from "./designers";

export type ProjectPageQuery = {
  page?: number;
  size?: number;
  type?: ProjectType;
  keyword?: string;
  hashtagId?: string;
  sort?: "title,asc" | "title,desc";
};

type ProjectSummaryDto = Project & { boothImageUrl: string | null; createdAt: string };

export type ProjectDetailDto = {
  id: string;
  title: string;
  type: ProjectType;
  content: string;
  url?: string | null;
  designer: DesignerDto;
  hashtags: { id: string; hashtagId: string; hashtagName: string }[];
  files: ProjectFile[];
  boothImageUrl: string | null;
};

export function fetchProjectDetail(id: string) {
  return getApiData<ProjectDetailDto>(`/projects/${encodeURIComponent(id)}`);
}

export function fetchProjectPage({ page = 0, size = 20, type, keyword, hashtagId, sort = "title,asc" }: ProjectPageQuery = {}) {
  const query = new URLSearchParams({ page: String(page), size: String(size), sort });
  if (type) query.set("type", type);
  if (keyword?.trim()) query.set("keyword", keyword.trim());
  if (hashtagId) query.set("hashtagId", hashtagId);
  return getApiData<PageResponse<ProjectSummaryDto>>(`/projects?${query}`);
}

export function fetchHashtagPage(page: number) {
  return getApiData<PageResponse<Hashtag>>(`/hashtags?page=${page}&size=30`);
}
