"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function ImagePreview({ selector }: { selector: string }) {
  const [selected, setSelected] = useState<{ src: string; alt: string } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const images = new Map<HTMLImageElement, { tabIndex: string | null; role: string | null; label: string | null }>();
    function register(image: HTMLImageElement) {
      if (images.has(image)) return;
      images.set(image, { tabIndex: image.getAttribute("tabindex"), role: image.getAttribute("role"), label: image.getAttribute("aria-label") });
      image.tabIndex = 0;
      image.setAttribute("role", "button");
      image.setAttribute("aria-label", `${image.alt} 크게 보기`);
      image.classList.add("cursor-zoom-in", "focus-visible:outline-2", "focus-visible:outline-[#ff483c]", "focus-visible:outline-offset-4");
    }
    function registerWithin(root: ParentNode) {
      if (root instanceof HTMLImageElement && root.matches(selector)) register(root);
      root.querySelectorAll<HTMLImageElement>(selector).forEach(register);
    }
    registerWithin(document);
    const observer = new MutationObserver(records => {
      for (const record of records) record.addedNodes.forEach(node => {
        if (node instanceof Element) registerWithin(node);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
    function open(image: HTMLImageElement) {
      setSelected({ src: image.currentSrc || image.src, alt: image.alt });
    }
    function onClick(event: MouseEvent) {
      const openDialog = dialog.current;
      if (openDialog?.open) {
        const previewImage = openDialog.querySelector("img");
        const bounds = previewImage?.getBoundingClientRect();
        const clickedPreview = bounds && event.clientX >= bounds.left && event.clientX <= bounds.right &&
          event.clientY >= bounds.top && event.clientY <= bounds.bottom;
        if (!clickedPreview) setSelected(null);
        return;
      }
      const target = event.target;
      const eventImage = target instanceof HTMLImageElement ? target : null;
      const pointImage = document.elementFromPoint(event.clientX, event.clientY);
      const image = eventImage?.matches(selector) ? eventImage
        : pointImage instanceof HTMLImageElement && pointImage.matches(selector) ? pointImage : null;
      if (!image) return;
      register(image);
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.focus({ preventScroll: true });
      open(image);
    }
    function onKeyDown(event: KeyboardEvent) {
      const image = event.target;
      if (!(image instanceof HTMLImageElement) || !image.matches(selector)) return;
      register(image);
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      open(image);
    }
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKeyDown);
      observer.disconnect();
      for (const [image, { tabIndex, role, label }] of images) {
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
      {/* Reuse the image already loaded for the page; opening the preview must not fetch the API image again. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={selected.src} alt={selected.alt}
        className="h-auto max-h-[calc(100dvh-128px)] w-auto max-w-full object-contain" />
    </dialog>, document.body,
  );
}
