import { useEffect, useRef, useState } from "react";
import { validateGuestbookDraft } from "@/lib/guestbook/api/guestbook";
import type { TerminalResult } from "@/lib/guestbook";
import GuestbookEntryList from "./guestbook-entry-list";

const buttonClassName = "min-h-10 cursor-pointer rounded border border-[#d9dde3] bg-white px-3 py-2 text-sm text-[#25282d] hover:border-[var(--label-off)] hover:bg-[#ff483c1a] hover:text-[var(--label-off)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--label-off)] disabled:cursor-wait disabled:opacity-50";
const fieldClassName = "w-full rounded border border-[#d9dde3] bg-white px-3 py-2 text-sm text-[#25282d] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] disabled:opacity-50";

export default function GuestbookCommandActions({ busy, confirming, onExecute, onDismiss }: {
  busy: boolean;
  confirming: boolean;
  onExecute: (command: string) => Promise<TerminalResult | undefined>;
  onDismiss: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [writing, setWriting] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const author = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (writing) author.current?.focus();
  }, [writing]);

  return <div className="max-h-[65%] shrink-0 overflow-y-auto border-b border-[#d9dde3] bg-[#f3f4f6] p-3 sm:px-4">
    <button type="button" aria-expanded={expanded} aria-controls="guestbook-gui-controls" onClick={() => setExpanded((value) => !value)} className="inline-flex min-h-8 cursor-pointer items-center gap-2 rounded border-0 bg-transparent px-2 py-1 text-sm text-[#726e67] hover:bg-[#ff483c1a] hover:text-[var(--label-off)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--label-off)]">
      <span>GUI</span>
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={`size-4 ${expanded ? "rotate-180" : ""}`}>
        <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
    <div id="guestbook-gui-controls" hidden={!expanded} className="pt-3">
    {confirming ? <div role="group" aria-label="방명록 작성 확인" className="flex flex-wrap gap-2">
      <button type="button" disabled={busy} onClick={() => void onExecute("y")} className={buttonClassName}>작성 (y)</button>
      <button type="button" disabled={busy} onClick={() => void onExecute("n")} className={buttonClassName}>취소 (n)</button>
    </div> : <>
      <div role="group" aria-label="명령어 바로 실행" className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} aria-expanded={viewing} aria-controls="guestbook-entry-list" onClick={() => {
          setViewing((value) => !value);
          setWriting(false);
          if (viewing) onDismiss();
        }} className={buttonClassName}>방명록 보기</button>
        <button type="button" disabled={busy} aria-expanded={writing} aria-controls="guestbook-write-form" onClick={() => {
          setWriting((value) => !value);
          setViewing(false);
          setError("");
          if (writing) onDismiss();
        }} className={buttonClassName}>방명록 쓰기</button>
        <button type="button" disabled={busy} title="help" onClick={() => void onExecute("help")} className={buttonClassName}>도움말</button>
      </div>
      {viewing && <GuestbookEntryList onClose={() => { setViewing(false); onDismiss(); }} />}
      {writing && <form id="guestbook-write-form" className="mt-3 grid gap-3" onSubmit={async (event) => {
        event.preventDefault();
        if (busy) return;
        const draft = { authorName: authorName.trim() || "anonymous", content: content.trim() };
        const validationError = validateGuestbookDraft(draft);
        if (validationError) {
          setError(validationError);
          return;
        }
        if (/\s/.test(draft.authorName)) {
          setError("이름에는 공백을 사용할 수 없습니다.");
          return;
        }
        setError("");
        const result = await onExecute(`gbwr -a ${draft.authorName} ${draft.content}`);
        if (result?.confirmation) {
          setWriting(false);
          setAuthorName("");
          setContent("");
        } else if (result?.error) setError(result.output);
      }}>
        <label className="grid gap-1 text-xs text-[#726e67]">
          이름 (선택)
          <input ref={author} value={authorName} onChange={(event) => setAuthorName(event.target.value)} maxLength={10} placeholder="anonymous" autoComplete="nickname" disabled={busy} className={fieldClassName} />
        </label>
        <label className="grid gap-1 text-xs text-[#726e67]">
          내용
          <textarea value={content} onChange={(event) => setContent(event.target.value)} maxLength={100} required rows={2} disabled={busy} aria-describedby="guestbook-write-count guestbook-write-error" className={`${fieldClassName} resize-y`} />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" disabled={busy} className={buttonClassName}>작성 내용 확인</button>
          <button type="button" disabled={busy} onClick={() => { setWriting(false); setError(""); onDismiss(); }} className={buttonClassName}>닫기</button>
          <span id="guestbook-write-count" className="ml-auto text-xs text-[#726e67]">{content.length}/100</span>
        </div>
        <p id="guestbook-write-error" role="alert" className="m-0 text-sm text-[#c7352a]">{error}</p>
      </form>}
    </>}
    </div>
  </div>;
}
