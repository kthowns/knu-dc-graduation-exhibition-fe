import { useEffect, useState } from "react";
import { listGuestbooks, type GuestbookEntry } from "@/features/guestbook/api/guestbook";
import type { PageResponse } from "@/types/api";

export default function GuestbookEntryList({ onClose }: { onClose: () => void }) {
  const [page, setPage] = useState(0);
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<PageResponse<GuestbookEntry> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    listGuestbooks(page).then((data) => {
      if (active) setResult(data);
    }).catch((failure: unknown) => {
      if (active) setError(failure instanceof Error ? failure.message : "방명록을 불러오지 못했습니다.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [page, retry]);

  function changePage(nextPage: number) {
    setLoading(true);
    setError("");
    setPage(nextPage);
  }

  const buttonClassName = "min-h-10 cursor-pointer rounded border border-[#d9dde3] bg-white px-3 py-2 text-sm hover:border-[var(--label-off)] hover:text-[var(--label-off)] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] disabled:cursor-default disabled:opacity-40";

  return <section id="guestbook-entry-list" aria-label="방명록 목록" aria-busy={loading} className="mt-3 rounded border border-[#d9dde3] bg-white p-3">
    <div className="mb-3 flex items-center justify-between gap-2">
      <h3 className="m-0 text-sm font-semibold">방명록</h3>
      <button type="button" onClick={onClose} className={buttonClassName}>닫기</button>
    </div>
    {loading ? <p role="status" className="my-4 text-sm text-[#726e67]">불러오는 중...</p>
      : error ? <div>
        <p role="alert" className="text-sm text-[#c7352a]">{error}</p>
        <button type="button" onClick={() => { setLoading(true); setError(""); setRetry((value) => value + 1); }} className={buttonClassName}>다시 시도</button>
      </div>
      : result?.content.length ? <ul className="m-0 list-none divide-y divide-[#d9dde3] p-0">
        {result.content.map((entry) => <li key={entry.id} className="py-3 first:pt-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="break-all text-sm font-semibold">{entry.authorName}</span>
            <time dateTime={entry.createdAt} className="text-xs text-[#726e67]">{new Date(entry.createdAt).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", hour12: false })}</time>
          </div>
          <p className="mt-2 mb-0 text-sm whitespace-pre-wrap break-words">{entry.content}</p>
        </li>)}
      </ul> : <p className="my-4 text-sm text-[#726e67]">작성된 방명록이 없습니다.</p>}
    <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#d9dde3] pt-3">
      <button type="button" disabled={loading || page === 0} onClick={() => changePage(page - 1)} className={buttonClassName}>이전</button>
      <span className="text-xs text-[#726e67]">{page + 1} 페이지</span>
      <button type="button" disabled={loading || !!error || !result?.hasNext} onClick={() => changePage(page + 1)} className={buttonClassName}>다음</button>
    </div>
  </section>;
}
