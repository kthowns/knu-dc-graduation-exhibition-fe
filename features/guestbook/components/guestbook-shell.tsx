"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { completeGuestbookCommand, formatGuestbookPath, guestbookHomePath, GuestbookTerminal, type TerminalResult } from "@/features/guestbook";
import GuestbookCommandActions from "./guestbook-command-actions";

const BrickGame = dynamic(() => import("./brick-game"));

export default function GuestbookShell({ minimized, onMinimize, onRestore, onClose }: {
  minimized: boolean;
  onMinimize: () => void;
  onRestore: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const restoreButton = useRef<HTMLButtonElement>(null);
  const [maximized, setMaximized] = useState(false);
  const [command, setCommand] = useState("");
  const [completionCandidates, setCompletionCandidates] = useState<string[]>([]);
  const [currentPath, setCurrentPath] = useState(guestbookHomePath);
  const [history, setHistory] = useState<(Pick<TerminalResult, "output" | "error"> & { command: string; path: string; reply: boolean })[]>([]);
  const [session] = useState(() => new GuestbookTerminal());
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const submitting = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const terminal = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (minimized) {
      restoreButton.current?.focus();
      return;
    }
    const element = dialog.current;
    if (!element) return;
    const previousOverflow = document.documentElement.style.overflow;
    element.showModal();
    input.current?.focus({ preventScroll: true });
    document.documentElement.style.overflow = "hidden";
    return () => {
      element.close();
      document.documentElement.style.overflow = previousOverflow;
    };
  }, [minimized]);

  useEffect(() => {
    const element = terminal.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [history]);

  async function executeCommand(submitted: string): Promise<TerminalResult | undefined> {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    const reply = session.awaitingConfirmation;
    setHistory((entries) => [...entries, { command: submitted, path: currentPath, reply, output: "" }]);
    setCommand("");
    setCompletionCandidates([]);
    try {
      const result = await session.execute(submitted, currentPath);
      setHistory((entries) => entries.map((entry, index) => index === entries.length - 1
        ? { ...entry, output: result.output, error: result.error }
        : entry));
      if (result.nextPath !== undefined) setCurrentPath(result.nextPath);
      setConfirming(session.awaitingConfirmation);
      if (result.openGame) setGameOpen(true);
      else requestAnimationFrame(() => input.current?.focus({ preventScroll: true }));
      return result;
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return createPortal(
    <>
    <dialog
      ref={dialog}
      aria-labelledby="guestbook-shell-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-black/30 p-4 backdrop:bg-transparent open:flex open:items-center open:justify-center sm:p-8"
    >
      <section className={`flex max-h-full w-full flex-col overflow-hidden rounded-xl border border-black/15 bg-white text-[#25282d] shadow-[0_24px_80px_#0003] [font-family:var(--font-pretendard),sans-serif] ${maximized ? "h-full" : "h-[480px] max-w-[860px]"}`}>
        <TerminalTitlebar
          maximized={maximized}
          onClose={onClose}
          onMinimize={onMinimize}
          onMaximize={() => setMaximized((value) => !value)}
        />
        <GuestbookCommandActions busy={busy} confirming={confirming} onExecute={executeCommand} onDismiss={() => requestAnimationFrame(() => input.current?.focus({ preventScroll: true }))} />
        <div ref={terminal} onClick={() => {
          if (window.getSelection()?.toString()) return;
          input.current?.focus({ preventScroll: true });
        }} className="min-h-0 flex-1 overflow-y-auto p-4 text-sm leading-6 [font-family:var(--font-jetbrains-mono),var(--font-pretendard),monospace] sm:text-base">
          <p className="m-0">KJDC 19th Graduation Exhibition</p>
          <p className="m-0">Guest Book</p>
          <p className="mt-2 mb-6 text-[#726e67]">help를 입력하면 사용 가능한 명령어를 확인할 수 있습니다.</p>
          <div role="log" aria-label="터미널 실행 기록" aria-live="polite" aria-relevant="additions">
            {history.map((entry, index) => <div key={index}>
              <div className="flex items-start gap-2">
                {entry.reply ? <span aria-hidden="true">&gt;</span> : <TerminalPrompt path={entry.path} />}
                <span className="min-w-0 whitespace-pre-wrap break-words">{entry.command}</span>
              </div>
              {entry.output && <pre className={`m-0 mb-2 whitespace-pre-wrap break-words font-[inherit] text-[inherit] leading-[inherit] ${entry.error ? "text-[#c7352a]" : "text-inherit"}`}>{entry.output}</pre>}
            </div>)}
          </div>
          <form className="flex items-start gap-2" onSubmit={(event) => {
            event.preventDefault();
            void executeCommand(command);
          }}>
            {confirming ? <span aria-hidden="true">&gt;</span> : <TerminalPrompt path={currentPath} />}
            <input ref={input} aria-label={confirming ? "방명록 작성 확인 (y/n)" : "터미널 명령어"} readOnly={busy} aria-busy={busy} value={command} onChange={(event) => { setCommand(event.target.value); setCompletionCandidates([]); }} onKeyDown={(event) => {
              if (event.key === "Enter" && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault();
              if (!confirming && !busy && event.key === "Tab" && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                const result = completeGuestbookCommand(command, event.currentTarget.selectionStart ?? command.length, currentPath);
                setCommand(result.input);
                setCompletionCandidates(result.candidates);
                requestAnimationFrame(() => input.current?.setSelectionRange(result.cursor, result.cursor));
              }
            }} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} className="min-h-6 min-w-0 flex-1 rounded-none border-0 bg-transparent p-0 font-[inherit] text-[inherit] leading-[inherit] text-inherit caret-[#111318] outline-none" />
          </form>
          <p className="m-0 whitespace-pre-wrap break-words text-[#726e67]" role="status" aria-live="polite">{busy ? "처리 중..." : completionCandidates.join("  ")}</p>
        </div>
      </section>
    </dialog>
    {gameOpen && <BrickGame onClose={() => {
      setGameOpen(false);
      requestAnimationFrame(() => input.current?.focus({ preventScroll: true }));
    }} />}
    {minimized && <button ref={restoreButton} type="button" onClick={onRestore} aria-label="최소화된 방명록 창 복원" className="fixed right-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-50 flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-[#d9dde3] bg-white px-4 py-3 text-sm text-[#111318] shadow-lg [font-family:var(--font-jetbrains-mono),monospace] hover:bg-[#f3f4f6] focus-visible:outline-2 focus-visible:outline-[#ff483c] sm:right-8">
      <Image src="/images/guestbook/terminal.svg" width={24} height={24} alt="" aria-hidden="true" />
      terminal
    </button>}
    </>,
    document.body,
  );
}

function TerminalPrompt({ path }: { path: string }) {
  return <span className="inline-flex shrink-0 gap-2" aria-hidden="true">
    <span className="font-semibold text-[var(--label-off)]">guest@kjdc</span>
    <span>{formatGuestbookPath(path)}</span>
    <span>$</span>
  </span>;
}

function TerminalTitlebar({ maximized, onClose, onMinimize, onMaximize }: {
  maximized: boolean;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
}) {
  return <div className="grid min-h-14 shrink-0 grid-cols-[84px_minmax(0,1fr)_84px] items-center border-b border-black/10 bg-[#f3f3f3] px-4">
          <div className="relative grid h-11 grid-cols-3">
            <Image src="/images/designers/title-dots.svg" width={68} height={12} alt="" aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2" />
            <button type="button" onClick={onClose} aria-label="방명록 창 닫기" title="닫기" className="relative cursor-pointer rounded-md border-0 bg-transparent hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[#ff483c]" />
            <button type="button" onClick={onMinimize} aria-label="방명록 창 최소화" title="최소화" className="relative cursor-pointer rounded-md border-0 bg-transparent hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[#ff483c]" />
            <button type="button" onClick={() => onMaximize()} aria-label={maximized ? "방명록 창 원래 크기로 복원" : "방명록 창 최대화"} aria-pressed={maximized} title={maximized ? "원래 크기로 복원" : "최대화"} className="relative cursor-pointer rounded-md border-0 bg-transparent hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[#ff483c]" />
          </div>
    <h2 id="guestbook-shell-title" className="m-0 flex min-w-0 items-center justify-center gap-2 text-sm font-semibold">
      <Image src="/images/guestbook/terminal.svg" width={20} height={20} alt="" aria-hidden="true" className="size-5 object-contain" />
      <span className="truncate">terminal</span>
    </h2>
    <span aria-hidden="true" />
  </div>;
}
