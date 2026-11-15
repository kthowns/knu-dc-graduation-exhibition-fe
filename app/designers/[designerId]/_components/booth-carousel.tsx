"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import type { BoothPhoto } from "@/types/designers";
import ImagePreview from "@/components/image-preview";

export default function BoothCarousel({ photos }: { photos: BoothPhoto[] }) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState<string[]>([]);
  const [dragOffset, setDragOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const gesture = useRef<{ pointerId: number; x: number; y: number; axis: "horizontal" | "vertical" | null } | null>(null);
  const multiple = photos.length > 1;
  function move(direction: number) {
    setIndex((current) => Math.max(0, Math.min(photos.length - 1, current + direction)));
  }
  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!multiple || !event.isPrimary || event.button !== 0) return;
    gesture.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, axis: null };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }
  function updateDrag(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (!start.axis && Math.max(Math.abs(deltaX), Math.abs(deltaY)) > 8) {
      start.axis = Math.abs(deltaX) > Math.abs(deltaY) ? "horizontal" : "vertical";
    }
    if (start.axis === "horizontal") {
      const width = event.currentTarget.clientWidth;
      const minOffset = index === photos.length - 1 ? 0 : -width;
      const maxOffset = index === 0 ? 0 : width;
      setDragOffset(Math.max(minOffset, Math.min(maxOffset, deltaX)));
    }
  }
  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - start.x;
    const threshold = Math.min(48, event.currentTarget.clientWidth * 0.15);
    if (event.type === "pointerup" && start.axis === "horizontal" && Math.abs(deltaX) >= threshold) {
      move(deltaX < 0 ? 1 : -1);
    }
    gesture.current = null;
    setDragOffset(0);
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }
  return (
    <div>
    <ImagePreview selector=".booth-previewable-image" />
    <div role="region" aria-roledescription="carousel" aria-label="프로젝트 부스 사진" onKeyDown={(event) => {
      if (!multiple) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }
    }}>
      <div className="relative aspect-[1240/675] max-h-[max(120px,calc(100svh-160px))] w-full overflow-hidden bg-[#e8eaed]">
        <div
          className={`absolute inset-0 flex touch-pan-y select-none motion-reduce:transition-none ${multiple ? "cursor-grab active:cursor-grabbing" : ""} ${dragging ? "transition-none" : "transition-transform duration-300 ease-out"}`}
          style={{ transform: `translateX(calc(-${index * 100}% + ${dragOffset}px))` }}
          onPointerDown={startDrag}
          onPointerMove={updateDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
        >
          {photos.map((photo, slide) => (
            <div key={photo.projectId} className="relative h-full w-full shrink-0" role="group" aria-roledescription="slide" aria-label={`${slide + 1} / ${photos.length}: ${photo.title}`} aria-hidden={index !== slide}>
              {failed.includes(photo.url) ? (
                <div className="grid h-full place-items-center px-6 text-center text-sm text-[#726e67]">부스 사진을 불러오지 못했습니다.</div>
              ) : (
                <Image src={photo.url} fill sizes="(max-width: 700px) calc(100vw - 48px), (max-width: 1100px) calc(100vw - 80px), calc(100vw - 200px)" alt={`${photo.title} 부스 사진`} draggable={false} className="booth-previewable-image object-contain" onError={() => setFailed((current) => [...current, photo.url])} />
              )}
            </div>
          ))}
        </div>
        {multiple && <>
          <button type="button" disabled={index === 0} onClick={() => move(-1)} aria-label="이전 부스 사진" className="absolute top-1/2 left-3 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-[#d9dadd] bg-white/90 text-[#111318] enabled:hover:bg-white disabled:cursor-default disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-2">
            <Chevron direction="left" />
          </button>
          <button type="button" disabled={index === photos.length - 1} onClick={() => move(1)} aria-label="다음 부스 사진" className="absolute top-1/2 right-3 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-[#d9dadd] bg-white/90 text-[#111318] enabled:hover:bg-white disabled:cursor-default disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-2">
            <Chevron direction="right" />
          </button>
        </>}
      </div>
      <div className="mt-3 flex items-center justify-between gap-4 text-sm text-[#726e67]" aria-live="polite" aria-atomic="true">
        <span className="min-w-0 break-words">{photos[index].title}</span>
        {multiple && <span className="shrink-0 tabular-nums">{index + 1} / {photos.length}</span>}
      </div>
    </div>
    </div>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={direction === "right" ? "rotate-180" : undefined}><path d="m15 6-6 6 6 6" /></svg>;
}
