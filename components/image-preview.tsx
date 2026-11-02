"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function ImagePreview({ selector }: { selector: string }) {
  const [selected, setSelected] = useState<{ src: string; alt: string } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const images = Array.from(document.querySelectorAll<HTMLImageElement>(selector));
    const originals = images.map(image => ({ image, tabIndex: image.getAttribute("tabindex"), role: image.getAttribute("role"), label: image.getAttribute("aria-label") }));
    function open(image: HTMLImageElement) {
      const url = new URL(image.src, location.href);
      setSelected({ src: url.pathname === "/_next/image" ? url.searchParams.get("url") ?? image.src : image.src, alt: image.alt });
    }
    function onClick(event: MouseEvent) {
      const image = event.target;
      if (!(image instanceof HTMLImageElement) || !images.includes(image)) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.focus({ preventScroll: true });
      open(image);
    }
    function onKeyDown(event: KeyboardEvent) {
      const image = event.target;
      if (!(image instanceof HTMLImageElement) || !images.includes(image)) return;
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      open(image);
    }
    for (const image of images) {
      image.tabIndex = 0;
      image.setAttribute("role", "button");
      image.setAttribute("aria-label", `${image.alt} 크게 보기`);
      image.classList.add("cursor-zoom-in", "focus-visible:outline-2", "focus-visible:outline-[#ff483c]", "focus-visible:outline-offset-4");
    }
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKeyDown);
      for (const { image, tabIndex, role, label } of originals) {
        const attributes = { tabindex: tabIndex, role, "aria-label": label };
        for (const [name, value] of Object.entries(attributes)) {
          if (value === null) image.removeAttribute(name);
          else image.setAttribute(name, value);
        }
        image.classList.remove("cursor-zoom-in", "focus-visible:outline-2", "focus-visible:outline-[#ff483c]", "focus-visible:outline-offset-4");
      }
    };
  }, [selector]);

  useEffect(() => {
    if (!selected) return;
    const element = dialog.current;
    if (!element) return;
    const overflow = document.documentElement.style.overflow;
    element.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      element.close();
      document.documentElement.style.overflow = overflow;
    };
  }, [selected]);

  if (!selected) return null;
  return createPortal(
    <dialog ref={dialog} role="dialog" aria-label="이미지 크게 보기" onClose={() => setSelected(null)}
      onClick={event => { if (event.target === event.currentTarget) setSelected(null); }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-black/90 p-5 text-white backdrop:bg-transparent open:flex open:items-center open:justify-center sm:p-12">
      <button type="button" autoFocus onClick={() => setSelected(null)} aria-label="확대 이미지 닫기"
        className="absolute top-[max(16px,env(safe-area-inset-top))] right-4 z-10 grid size-12 cursor-pointer place-items-center rounded-full border border-white/30 bg-black/50 text-3xl text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white">×</button>
      <Image src={selected.src} alt={selected.alt} width={2000} height={2000} unoptimized
        className="h-auto max-h-[calc(100dvh-128px)] w-auto max-w-full object-contain" />
    </dialog>, document.body,
  );
}
