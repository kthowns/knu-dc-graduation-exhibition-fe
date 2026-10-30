"use client";

import Image from "next/image";
import { useState } from "react";
import type { BoothPhoto } from "@/types/designers";

export default function BoothCarousel({ photos }: { photos: BoothPhoto[] }) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState<string[]>([]);
  const multiple = photos.length > 1;
  function move(direction: number) {
    setIndex((current) => (current + direction + photos.length) % photos.length);
  }
  return (
    <div role="region" aria-roledescription="carousel" aria-label="프로젝트 부스 사진" onKeyDown={(event) => {
      if (!multiple) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }
    }}>
      <div className="relative aspect-[1240/675] w-full overflow-hidden bg-[#e8eaed]">
        <div className="flex h-full transition-transform duration-300 ease-out motion-reduce:transition-none" style={{ transform: `translateX(-${index * 100}%)` }}>
          {photos.map((photo, slide) => (
            <div key={photo.projectId} className="relative h-full w-full shrink-0" role="group" aria-roledescription="slide" aria-label={`${slide + 1} / ${photos.length}: ${photo.title}`} aria-hidden={index !== slide}>
              {failed.includes(photo.url) ? (
                <div className="grid h-full place-items-center px-6 text-center text-sm text-[#726e67]">부스 사진을 불러오지 못했습니다.</div>
              ) : (
                <Image src={photo.url} fill sizes="(max-width: 700px) calc(100vw - 48px), (max-width: 1100px) calc(100vw - 80px), calc(100vw - 200px)" alt={`${photo.title} 부스 사진`} className="object-contain" onError={() => setFailed((current) => [...current, photo.url])} />
              )}
            </div>
          ))}
        </div>
        {multiple && <>
          <button type="button" onClick={() => move(-1)} aria-label="이전 부스 사진" className="absolute top-1/2 left-3 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-[#d9dadd] bg-white/90 text-[#111318] hover:bg-white focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-2">
            <Chevron direction="left" />
          </button>
          <button type="button" onClick={() => move(1)} aria-label="다음 부스 사진" className="absolute top-1/2 right-3 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-[#d9dadd] bg-white/90 text-[#111318] hover:bg-white focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-2">
            <Chevron direction="right" />
          </button>
        </>}
      </div>
      <div className="mt-3 flex items-center justify-between gap-4 text-sm text-[#726e67]" aria-live="polite" aria-atomic="true">
        <span>{photos[index].title}</span>
        {multiple && <span className="shrink-0 tabular-nums">{index + 1} / {photos.length}</span>}
      </div>
    </div>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={direction === "right" ? "rotate-180" : undefined}><path d="m15 6-6 6 6 6" /></svg>;
}
