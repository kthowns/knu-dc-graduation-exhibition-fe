"use client";

import { useEffect, useRef, useState } from "react";

const contentPadding = "px-[100px] [@media(max-width:1200px)]:px-10 [@media(max-width:600px)]:px-6";
// Preserve the image geometry from the previous viewport-height layout.
const sectionContent = "flex w-full min-w-0 flex-col [--behind-image-height:max(120px,calc(100svh-324px))] [@media(max-width:1000px)]:[--behind-image-height:max(120px,calc(100svh-304px))] [@media(max-width:600px)]:[--behind-image-height:max(120px,calc(100svh-266px))]";
const mono = "[font-family:var(--font-jetbrains-mono),monospace]";
const control = "absolute top-1/2 z-10 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-[#d9dadd] bg-white/90 text-[#111318] enabled:hover:bg-white disabled:cursor-default disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-2";

function CarouselArrow({ direction, label, onClick, disabled }: { direction: "left" | "right"; label: string; onClick: () => void; disabled: boolean }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} disabled={disabled} className={`${control} ${direction === "left" ? "left-3" : "right-3"}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={direction === "right" ? "rotate-180" : undefined}><path d="m15 6-6 6 6 6" /></svg>
    </button>
  );
}

// Layout samples only; replace these slots with the image API response.
const exhibitionSlots = ["01", "02", "03", "04"];
const processSlots = [
  { number: "01", title: "포스터 제작" },
  { number: "02", title: "제작" },
  { number: "03", title: "인테리어" },
  { number: "04", title: "포스터 제작" },
];

function ImagePlaceholder({ label, dark = false }: { label: string; dark?: boolean }) {
  return (
    <div role="img" aria-label={`${label} 이미지 준비 중`} className={`flex h-full w-full flex-col items-center justify-center gap-3 border border-[#111318]/5 ${dark ? "bg-[#d9dde3]" : "bg-[#e4e6e9]"} text-[#726e67]`}>
      <span aria-hidden="true" className={`text-xs ${mono}`}>{label}</span>
      <span className="text-sm">이미지 준비 중</span>
    </div>
  );
}

export default function BehindGallery() {
  const [current, setCurrent] = useState(0);
  const processTrack = useRef<HTMLDivElement>(null);
  const [processEdges, setProcessEdges] = useState({ start: true, end: false });
  const swipeStart = useRef<{ x: number; y: number; scrollLeft: number } | null>(null);
  const exhibitionSwipe = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const track = processTrack.current;
    if (!track) return;
    function updateEdges() {
      if (!track) return;
      setProcessEdges({ start: track.scrollLeft <= 1, end: track.scrollLeft + track.clientWidth >= track.scrollWidth - 1 });
    }
    const observer = new ResizeObserver(updateEdges);
    observer.observe(track);
    if (track.firstElementChild) observer.observe(track.firstElementChild);
    track.addEventListener("scroll", updateEdges, { passive: true });
    updateEdges();
    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", updateEdges);
    };
  }, []);

  function moveSlide(direction: number) {
    setCurrent((index) => Math.max(0, Math.min(exhibitionSlots.length - 1, index + direction)));
  }

  function moveProcess(direction: number) {
    const track = processTrack.current;
    const card = track?.querySelector("li");
    if (!track || !card) return;
    const list = card.parentElement;
    const gap = list ? Number.parseFloat(getComputedStyle(list).columnGap) : 0;
    track.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return (
    <>
      <section aria-labelledby="exhibition-view-title">
        <div className={`${sectionContent} ${contentPadding}`}>
          <div className="mb-[38px] flex h-[54px] shrink-0 items-center justify-between gap-4 [@media(max-width:600px)]:mb-6 [@media(max-width:600px)]:h-10">
            <h1 id="exhibition-view-title" className="text-4xl leading-[54px] font-bold tracking-[-0.32px] [@media(max-width:600px)]:text-[28px] [@media(max-width:600px)]:leading-10">전시회 전경</h1>
            <p className={`pb-1 text-xs leading-5 text-[#8e8d92] ${mono}`}>EXHIBITION VIEW</p>
          </div>
          <div role="region" aria-roledescription="캐러셀" aria-label="전시회 전경" tabIndex={0}
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest("button")) return;
              exhibitionSwipe.current = { x: event.clientX, y: event.clientY };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerUp={(event) => {
              const start = exhibitionSwipe.current;
              exhibitionSwipe.current = null;
              if (!start) return;
              const distanceX = start.x - event.clientX;
              const distanceY = start.y - event.clientY;
              if (Math.abs(distanceX) >= 40 && Math.abs(distanceX) > Math.abs(distanceY)) moveSlide(Math.sign(distanceX));
            }}
            onPointerCancel={() => { exhibitionSwipe.current = null; }}
            onKeyDown={(event) => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              event.preventDefault();
              moveSlide(event.key === "ArrowRight" ? 1 : -1);
            }}
            className="relative h-[var(--behind-image-height)] w-full touch-pan-y overflow-hidden focus-visible:outline-2 focus-visible:outline-[var(--label-off)]">
            <div className="flex h-full select-none transition-transform duration-700 ease-in-out motion-reduce:transition-none" style={{ transform: `translateX(-${current * 100}%)` }}>
              {exhibitionSlots.map((slot, index) => (
                <div key={slot} className="h-full w-full shrink-0" aria-hidden={index !== current}>
                  <ImagePlaceholder label={`EXHIBITION VIEW / ${slot}`} dark={index % 2 === 1} />
                </div>
              ))}
            </div>
            <CarouselArrow direction="left" label="이전 전시회 전경" disabled={current === 0} onClick={() => moveSlide(-1)} />
            <CarouselArrow direction="right" label="다음 전시회 전경" disabled={current === exhibitionSlots.length - 1} onClick={() => moveSlide(1)} />
          </div>
          <div className={`mt-[34px] flex min-h-[22px] items-center justify-between gap-4 text-xs leading-5 text-[#8e8d92] ${mono} [@media(max-width:600px)]:mt-4 [@media(max-width:600px)]:flex-wrap`}>
            <p>{"c:\\> deploy 19th Graduation Exhibition"}</p>
            <div className="flex items-center">
              <span aria-live="polite" aria-atomic="true" className="mr-2 tabular-nums">{exhibitionSlots[current]} / 04</span>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="process-title" className="mt-[100px] [@media(max-width:1000px)]:mt-20 [@media(max-width:600px)]:mt-16">
        <div className={`${sectionContent} ${contentPadding}`}>
          <div className="mb-11 flex h-[54px] shrink-0 items-center justify-between gap-4 [@media(max-width:600px)]:mb-6 [@media(max-width:600px)]:h-10">
            <h2 id="process-title" className="text-4xl leading-[54px] font-bold tracking-[-0.32px] [@media(max-width:600px)]:text-[28px] [@media(max-width:600px)]:leading-10">제작과정</h2>
          </div>
          <div className="relative h-[calc(var(--behind-image-height)+82px)]">
          <div id="process-gallery" ref={processTrack} role="region" aria-roledescription="캐러셀" aria-label="제작과정" tabIndex={0}
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return;
              swipeStart.current = { x: event.clientX, y: event.clientY, scrollLeft: event.currentTarget.scrollLeft };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              const start = swipeStart.current;
              if (!start) return;
              const distanceX = start.x - event.clientX;
              const distanceY = start.y - event.clientY;
              if (Math.abs(distanceX) <= Math.abs(distanceY)) return;
              event.currentTarget.scrollLeft = start.scrollLeft + distanceX;
            }}
            onPointerUp={() => { swipeStart.current = null; }}
            onPointerCancel={() => { swipeStart.current = null; }}
            onLostPointerCapture={() => { swipeStart.current = null; }}
            onKeyDown={(event) => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              event.preventDefault();
              moveProcess(event.key === "ArrowRight" ? 1 : -1);
            }}
            className="h-full touch-pan-y cursor-grab overflow-hidden select-none active:cursor-grabbing focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--label-off)]">
            <ul className="flex h-full gap-9 [@media(max-width:600px)]:gap-6">
              {processSlots.map((slot, index) => (
                <li key={slot.number} className="flex h-full min-w-0 basis-[calc((100%-72px)/3)] shrink-0 flex-col [@media(max-width:600px)]:basis-[80%]">
                  <div className="min-h-0 flex-1">
                    <ImagePlaceholder label={`PROCESS / ${slot.number}`} dark={index % 2 === 1} />
                  </div>
                  <div className="h-[82px] shrink-0 pt-6">
                    <p className="text-base leading-5 text-[#8e8d92]">{slot.number}</p>
                    <h3 className="mt-2 text-lg leading-[30px] font-semibold text-[#7f7f7f]">{slot.title}</h3>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 bottom-[82px] [&>button]:pointer-events-auto">
            <CarouselArrow direction="left" label="이전 제작과정" disabled={processEdges.start} onClick={() => moveProcess(-1)} />
            <CarouselArrow direction="right" label="다음 제작과정" disabled={processEdges.end} onClick={() => moveProcess(1)} />
          </div>
          </div>
        </div>
      </section>
    </>
  );
}
