"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PageResponse } from "@/types/api";
import type { Hashtag } from "@/types/projects";

export default function HashtagStrip({ initialPage, initialError, selected, onSelect }: {
  initialPage?: PageResponse<Hashtag>;
  initialError: boolean;
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const [data, setData] = useState(initialPage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [directions, setDirections] = useState({ left: false, right: false });
  const viewport = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLSpanElement>(null);
  const pending = useRef<AbortController | null>(null);
  const drag = useRef<{ id: number; x: number; scroll: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const selectedTag = data?.content.find(tag => tag.id === selected);

  const updateDirections = useCallback(() => {
    const element = viewport.current;
    if (!element) return;
    const left = element.scrollLeft > 2;
    const right = element.scrollWidth - element.clientWidth - element.scrollLeft > 2;
    setDirections(previous => previous.left === left && previous.right === right ? previous : { left, right });
  }, []);

  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const observer = new ResizeObserver(updateDirections);
    observer.observe(element);
    const frame = requestAnimationFrame(updateDirections);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [data, loading, error, updateDirections]);

  function scroll(direction: -1 | 1) {
    const element = viewport.current;
    if (!element) return;
    element.scrollBy({ left: direction * element.clientWidth * 0.75,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  const load = useCallback(async (page: number) => {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setLoading(true);
    setError(false);
    try {
      const response = await fetch(`/project-tags-data?page=${page}`, { signal: controller.signal, cache: "no-store" });
      if (!response.ok) throw new Error("Failed to load hashtags");
      const result: PageResponse<Hashtag> = await response.json();
      if (controller.signal.aborted) return;
      setData(previous => {
        if (!previous || page === 0) return result;
        const ids = new Set(previous.content.map(tag => tag.id));
        return { ...result, content: [...previous.content, ...result.content.filter(tag => !ids.has(tag.id))] };
      });
    } catch {
      if (!controller.signal.aborted) setError(true);
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        if (!controller.signal.aborted) setLoading(false);
      }
    }
  }, []);

  useEffect(() => () => { pending.current?.abort(); }, []);
  useEffect(() => {
    if (!data?.hasNext || loading || error || !end.current || !viewport.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void load(data.page + 1);
    }, { root: viewport.current, rootMargin: "0px 200px" });
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [data, loading, error, load]);

  return <div className="mb-4 min-w-0">
    <div className="relative">
    <div ref={viewport} role="group" aria-label="해시태그 필터" tabIndex={0}
      onScroll={updateDirections}
      className="flex min-h-10 w-full cursor-grab touch-pan-x items-center gap-6 overflow-x-auto overscroll-x-contain px-1 py-1 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-2"
      onPointerDown={event => {
        if (event.pointerType !== "mouse" || event.button !== 0) return;
        suppressClick.current = false;
        drag.current = { id: event.pointerId, x: event.clientX, scroll: event.currentTarget.scrollLeft, moved: false };
      }}
      onPointerMove={event => {
        const current = drag.current;
        if (!current || current.id !== event.pointerId) return;
        const distance = event.clientX - current.x;
        if (!current.moved && Math.abs(distance) <= 6) return;
        current.moved = true;
        suppressClick.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.scrollLeft = current.scroll - distance;
      }}
      onPointerUp={event => {
        drag.current = null;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
      }}
      onPointerCancel={() => { drag.current = null; }}
      onClickCapture={event => {
        if (suppressClick.current && event.detail !== 0) {
          event.preventDefault();
          event.stopPropagation();
          suppressClick.current = false;
        }
      }}>
      {data?.content.map(({ id, name }) => <button type="button" key={id} aria-pressed={selected === id} onClick={() => onSelect(id)}
        className="min-h-8 shrink-0 cursor-inherit border-0 bg-transparent p-0 text-sm whitespace-nowrap hover:text-[var(--label-off)] aria-pressed:text-[var(--label-off)] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-2"># {name}</button>)}
      {data?.hasNext && <span ref={end} className="h-8 w-px shrink-0" aria-hidden="true" />}
      {loading && <span role="status" className="shrink-0 text-sm text-[#726e67]">태그를 불러오는 중입니다.</span>}
      {error && <button type="button" onClick={() => void load(data ? data.page + 1 : 0)} className="shrink-0 cursor-pointer text-sm whitespace-nowrap text-[var(--label-off)] underline focus-visible:outline-2 focus-visible:outline-[var(--label-off)]">태그 다시 불러오기</button>}
    </div>
    {directions.left && <div className="pointer-events-none absolute inset-y-0 left-0 flex w-16 items-center bg-gradient-to-r from-[var(--background)] from-50% to-transparent">
      <button type="button" aria-label="이전 해시태그 보기" onClick={() => scroll(-1)}
        className="pointer-events-auto grid size-8 cursor-pointer place-items-center rounded-full border border-[#d9dde3] bg-[var(--background)] text-[#62666d] shadow-sm transition-colors hover:border-[var(--label-off)] hover:text-[var(--label-off)] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-2 motion-reduce:transition-none">
        <span aria-hidden="true" className="text-xl leading-none">‹</span>
      </button>
    </div>}
    {directions.right && <div className="pointer-events-none absolute inset-y-0 right-0 flex w-16 items-center justify-end bg-gradient-to-l from-[var(--background)] from-50% to-transparent">
      <button type="button" aria-label="다음 해시태그 보기" onClick={() => scroll(1)}
        className="pointer-events-auto grid size-8 cursor-pointer place-items-center rounded-full border border-[#d9dde3] bg-[var(--background)] text-[#62666d] shadow-sm transition-colors hover:border-[var(--label-off)] hover:text-[var(--label-off)] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-2 motion-reduce:transition-none">
        <span aria-hidden="true" className="text-xl leading-none">›</span>
      </button>
    </div>}
    </div>
    {selectedTag && <div className="mt-3 flex flex-wrap items-center gap-2" aria-live="polite">
      <span className="text-xs text-[#62666d]">선택한 태그</span>
      <button type="button" aria-label={`# ${selectedTag.name} 선택 해제`}
        onClick={() => { onSelect(selectedTag.id); viewport.current?.focus({ preventScroll: true }); }}
        className="inline-flex min-h-8 max-w-full cursor-pointer items-center gap-2 rounded-full border border-[#ff483c40] bg-[#ff483c0a] px-3 py-1 text-sm font-medium text-[var(--label-off)] hover:bg-[#ff483c1a] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-2">
        <span className="min-w-0 text-left [overflow-wrap:anywhere]"># {selectedTag.name}</span>
        <span aria-hidden="true" className="shrink-0 text-[18px] leading-6">×</span>
      </button>
    </div>}
  </div>;
}
