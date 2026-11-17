import "server-only";
import { getApiData } from "@/data/http/client";
import type { PageResponse } from "@/types/api";

export type ProfessorDto = {
  id: string;
  name: string;
  priority: number;
  profileImageUrl?: string | null;
  campus: string;
  labAddress: string;
  primaryMajor: string | null;
  secondaryMajor: string | null;
  contacts: {
    id: string;
    contactType: "PHONE" | "EMAIL" | "INSTAGRAM";
    contactValue: string;
  }[];
};

export function fetchProfessorPage(page = 0, size = 100) {
  return getApiData<PageResponse<ProfessorDto>>(`/professors?page=${page}&size=${size}`);
}
