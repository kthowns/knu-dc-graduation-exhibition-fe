import { getApiBaseUrl } from "@/data/http/client";
import { validateGuestbookDraft } from "@/features/guestbook/api/guestbook";

function errorResponse(message: string, status: number) {
  return Response.json({ message }, { status, headers: { "Cache-Control": "no-store" } });
}

async function forwardRequest(path: string, options?: RequestInit) {
  try {
    const response = await fetch(`${getApiBaseUrl()}/api/v1/guestbooks${path}`, {
      ...options,
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
      headers: { Accept: "application/json", ...options?.headers },
    });
    return new Response(await response.text(), {
      status: response.status,
      headers: {
        "Content-Type": response.headers.get("Content-Type") ?? "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return errorResponse("방명록 서버에 연결할 수 없습니다. 잠시 후 다시 시도해주세요.", 502);
  }
}

export async function GET(request: Request) {
  const page = new URL(request.url).searchParams.get("page") ?? "0";
  if (!/^\d+$/.test(page) || !Number.isSafeInteger(Number(page)) || Number(page) > 2147483647) {
    return errorResponse("조회 페이지가 올바르지 않습니다.", 400);
  }
  return forwardRequest(`?page=${Number(page)}&size=20&sort=createdAt,desc`);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("작성 정보가 올바르지 않습니다.", 400);
  }
  if (!body || typeof body !== "object" || !("authorName" in body) || !("content" in body)
    || typeof body.authorName !== "string" || typeof body.content !== "string") {
    return errorResponse("이름과 내용을 입력해주세요.", 400);
  }
  const draft = { authorName: body.authorName, content: body.content };
  const error = validateGuestbookDraft(draft);
  if (error) return errorResponse(error, 400);
  return forwardRequest("", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(draft),
  });
}
