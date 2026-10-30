import "server-only";
import { getApiData } from "@/data/http/client";
import type { PageResponse } from "@/types/api";

export type DesignerDto = {
  id: string;
  name: string;
  englishName: string;
  majorType: "VISUAL" | "INDUSTRIAL";
  icons: { type: "BLACK" | "HOVERED"; url: string }[];
};

export type DesignerPageQuery = {
  page?: number;
  size?: number;
  majorType?: DesignerDto["majorType"];
  keyword?: string;
  sort?: "name,asc" | "name,desc";
};

export type DesignerDetailDto = DesignerDto & {
  description: string;
  contacts: {
    id: string;
    type: "EMAIL" | "PHONE" | "INSTAGRAM" | "ETC";
    content: string;
    url: string | null;
  }[];
  projects: {
    id: string;
    title: string;
    thumbnailUrl: string | null;
    boothImageUrl: string | null;
  }[];
};

export function fetchDesignerDetail(id: string) {
  return getApiData<DesignerDetailDto>(`/designers/${encodeURIComponent(id)}`);
}

export function fetchDesignerPage({ page = 0, size = 20, majorType, keyword, sort = "name,asc" }: DesignerPageQuery = {}) {
  const query = new URLSearchParams({ page: String(page), size: String(size) });
  if (majorType) query.set("majorType", majorType);
  if (keyword?.trim()) query.set("keyword", keyword.trim());
  query.set("sort", sort);
  return getApiData<PageResponse<DesignerDto>>(`/designers?${query}`);
}
