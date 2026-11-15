import "server-only";
import { getApiData } from "@/data/http/client";
import type { PageResponse } from "@/types/api";
import type { BehindImage, CommonImageType } from "@/types/behind";

export function fetchCommonImagePage(type: CommonImageType, page = 0) {
  const path = type === "EXHIBITION_VIEW" ? "exhibition-view" : "making-process";
  return getApiData<PageResponse<BehindImage>>(`/common-images/${path}?page=${page}&size=100`);
}
