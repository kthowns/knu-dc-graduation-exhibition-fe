"use client";

import { useEffect } from "react";

export default function SectionScroll() {
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>(".about-section"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let scrollLocked = false;
    let animationEndsAt = 0;
    let unlockTimer: ReturnType<typeof setTimeout>;
    let wheelDistance = 0;
    let lastWheelAt = 0;

    // 콘텐츠의 자연 높이를 기준으로 축소하여 내부 스크롤 없이 한 화면에 맞춘다.
    function fitSections() {
      for (const section of sections) {
        const content = section.querySelector<HTMLElement>(".about-container");
        if (!content) continue;
        const style = getComputedStyle(section);
        const availableHeight = section.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        const scale = Math.min(1, Math.max(0, availableHeight) / Math.max(1, content.offsetHeight));
        content.style.setProperty("--section-scale", String(scale));
      }
    }

    const resizeObserver = new ResizeObserver(fitSections);
    for (const section of sections) {
      resizeObserver.observe(section);
      const content = section.querySelector(".about-container");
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
      if (!(event.target instanceof Element)) return;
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
      const currentIndex = sections.reduce((nearest, section, index) => {
        const distance = Math.abs(section.getBoundingClientRect().top);
        return distance < Math.abs(sections[nearest].getBoundingClientRect().top) ? index : nearest;
      }, 0);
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
      scrollLocked = true;
      animationEndsAt = now + (reducedMotion.matches ? 0 : 800);
      nextSection.scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth", block: "start" });
      unlockAfterGesture();
    }

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      clearTimeout(unlockTimer);
      resizeObserver.disconnect();
      window.removeEventListener("wheel", onWheel);
    };
  }, []);

  return null;
}
