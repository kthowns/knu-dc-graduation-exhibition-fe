import type { ErrorResponse, PageResponse } from "@/types/api";

export type GuestbookEntry = {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
};

export type GuestbookDraft = Pick<GuestbookEntry, "authorName" | "content">;

export function validateGuestbookDraft(draft: GuestbookDraft): string | null {
  if (!draft.authorName.trim()) return "이름을 입력해주세요.";
  if (draft.authorName.length > 10) return "이름은 10자 이하로 입력해주세요.";
  if (!draft.content.trim()) return "내용을 입력해주세요.";
  if (draft.content.length > 100) return "내용은 100자 이하로 입력해주세요.";
  return null;
}

async function requestGuestbook<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...options, cache: "no-store", signal: AbortSignal.timeout(10000) });
  const body: ({ data?: T } & Partial<ErrorResponse>) | null = await response.json().catch(() => null);
  if (!response.ok) {
    const errorCode = body?.errorCode ? ` [${body.errorCode}]` : "";
    throw new Error(`(${response.status})${errorCode} ${body?.message ?? "방명록 요청에 실패했습니다."}`);
  }
  if (body?.data == null) throw new Error("방명록 응답을 확인할 수 없습니다.");
  return body.data;
}

export function listGuestbooks(page: number): Promise<PageResponse<GuestbookEntry>> {
  return requestGuestbook(`/guestbooks-data?page=${page}`);
}

export function createGuestbook(draft: GuestbookDraft): Promise<GuestbookEntry> {
  return requestGuestbook("/guestbooks-data", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(draft),
  });
}
