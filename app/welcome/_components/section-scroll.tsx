"use client";

import { useEffect } from "react";

export default function WelcomeSectionScroll() {
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>(".welcome-section"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let scrollLocked = false;
    let animationEndsAt = 0;
    let unlockTimer: ReturnType<typeof setTimeout>;
    let wheelDistance = 0;
    let lastWheelAt = 0;
    let touchStart: { x: number; y: number; sectionIndex: number; moved: boolean } | null = null;

    function nearestSectionIndex() {
      return sections.reduce((nearest, section, index) => {
        return Math.abs(section.getBoundingClientRect().top) < Math.abs(sections[nearest].getBoundingClientRect().top)
          ? index : nearest;
      }, 0);
    }

    function moveToSection(section: HTMLElement) {
      scrollLocked = true;
      animationEndsAt = performance.now() + (reducedMotion.matches ? 0 : 800);
      section.scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth", block: "start" });
      unlockAfterGesture();
    }

    function onTouchStart(event: TouchEvent) {
      touchStart = null;
      if (event.touches.length !== 1 || !(event.target instanceof Element)) return;
      const section = event.target.closest<HTMLElement>(".welcome-section");
      if (!section) return;
      if (event.target.closest("input, textarea, select, [contenteditable=true], [role=dialog]")) return;

      const touch = event.touches[0];
      touchStart = { x: touch.clientX, y: touch.clientY, sectionIndex: nearestSectionIndex(), moved: false };
    }

    function onTouchMove(event: TouchEvent) {
      // 두 손가락 확대와 가로 제스처는 브라우저의 기본 동작을 유지한다.
      if (event.touches.length !== 1) {
        touchStart = null;
        return;
      }
      if (!touchStart) return;
      const touch = event.touches[0];
      const distanceY = touchStart.y - touch.clientY;
      const distanceX = touchStart.x - touch.clientX;
      if (Math.abs(distanceY) <= Math.abs(distanceX)) return;

      if (touchStart.moved || scrollLocked) {
        if (event.cancelable) event.preventDefault();
        return;
      }
      const nextSection = sections[touchStart.sectionIndex + Math.sign(distanceY)];
      // 첫 섹션 위와 마지막 섹션 아래에서는 일반 스크롤을 허용한다.
      if (!nextSection) return;
      if (event.cancelable) event.preventDefault();
      if (Math.abs(distanceY) < 32) return;

      touchStart.moved = true;
      moveToSection(nextSection);
    }

    function onTouchEnd() {
      touchStart = null;
    }

    // 콘텐츠의 자연 높이를 기준으로 축소하여 내부 스크롤 없이 한 화면에 맞춘다.
    function fitSections() {
      for (const section of sections) {
        const content = section.querySelector<HTMLElement>(".welcome-container");
        if (!content) continue;
        const style = getComputedStyle(section);
        const availableHeight = section.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        const copyFrame = content.querySelector<HTMLElement>(".welcome-introduction-copy-frame");
        const copy = content.querySelector<HTMLElement>(".welcome-introduction-copy");
        if (copyFrame && copy && window.matchMedia("(max-width: 600px)").matches) {
          const video = content.querySelector("video");
          const gap = parseFloat(getComputedStyle(content).rowGap) || 0;
          const remainingHeight = Math.max(0, availableHeight - (video?.offsetHeight ?? 0) - gap);
          const scale = Math.min(1, remainingHeight / Math.max(1, copy.offsetHeight));
          copy.style.setProperty("--welcome-copy-scale", String(scale));
          copyFrame.style.height = `${copy.offsetHeight * scale}px`;
          content.style.setProperty("--section-scale", "1");
          continue;
        }
        copyFrame?.style.removeProperty("height");
        copy?.style.removeProperty("--welcome-copy-scale");
        const scale = Math.min(1, Math.max(0, availableHeight) / Math.max(1, content.offsetHeight));
        content.style.setProperty("--section-scale", String(scale));
      }
    }

    const resizeObserver = new ResizeObserver(fitSections);
    for (const section of sections) {
      resizeObserver.observe(section);
      const content = section.querySelector(".welcome-container");
      if (content) resizeObserver.observe(content);
    }
    fitSections();

    function unlockAfterGesture() {
      clearTimeout(unlockTimer);
      // 이동이 끝나고 휠 관성도 멈춘 뒤에만 다음 섹션 이동을 허용한다.
      const delay = Math.max(animationEndsAt - performance.now(), 180);
      unlockTimer = setTimeout(() => { scrollLocked = false; }, delay);
    }

    function onWheel(event: WheelEvent) {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.deltaY === 0) return;
      if (!(event.target instanceof Element) || !event.target.closest(".welcome-page")) return;
      if (event.target.closest("input, textarea, select, [contenteditable=true], [role=dialog]")) return;

      // 별도 스크롤 영역이 있으면 해당 영역의 기본 동작을 우선한다.
      for (let element: Element | null = event.target; element && element !== document.body; element = element.parentElement) {
        const style = getComputedStyle(element);
        if (/(auto|scroll)/.test(style.overflowY) && element.scrollHeight > element.clientHeight) return;
      }

      if (scrollLocked) {
        event.preventDefault();
        unlockAfterGesture();
        return;
      }

      const direction = Math.sign(event.deltaY);
      const currentIndex = nearestSectionIndex();
      const currentSection = sections[currentIndex];
      if (!currentSection) return;
      // 마지막 섹션 아래의 푸터와 첫 섹션 위의 헤더는 일반 스크롤로 접근한다.
      const nextSection = sections[currentIndex + direction];
      if (!nextSection) return;

      event.preventDefault();
      const now = performance.now();
      if (now - lastWheelAt > 180 || Math.sign(wheelDistance) !== direction) wheelDistance = 0;
      lastWheelAt = now;
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      wheelDistance += delta;
      if (Math.abs(wheelDistance) < 12) return;

      wheelDistance = 0;
      moveToSection(nextSection);
    }

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      clearTimeout(unlockTimer);
      resizeObserver.disconnect();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, []);

  return null;
}
