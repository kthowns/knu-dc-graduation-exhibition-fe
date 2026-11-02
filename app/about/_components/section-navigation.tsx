"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const sections = [
  { id: "introduction", label: "전시 소개" },
  { id: "schedule", label: "전시 일정" },
  { id: "directions", label: "오시는 길" },
  { id: "faculty", label: "지도교수" },
  { id: "committee", label: "졸업준비위원회" },
];

export default function SectionNavigation() {
  const [current, setCurrent] = useState("introduction");

  useEffect(() => {
    // 화면 중앙을 차지하는 섹션에 활성 표시를 맞춘다.
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setCurrent(entry.target.id);
      }
    }, { rootMargin: "-49% 0px -49% 0px" });

    for (const section of sections) {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  return <>
    <nav className="about-section-navigation [@media(max-width:600px)]:hidden!" aria-label="About 섹션 이동">
      <Image src={`/images/about/section-${current}.svg`} width={12} height={124} alt="" aria-hidden="true" />
      {sections.map(({ id, label }, index) => (
        <a key={id} href={`#${id}`} aria-label={label} aria-current={id === current ? "location" : undefined} style={{ top: index * 28 - 6 }}>
          <span>{label}</span>
        </a>
      ))}
    </nav>
    <nav aria-label="About 섹션 이동" className="fixed bottom-[max(20px,env(safe-area-inset-bottom))] left-1/2 z-30 hidden -translate-x-1/2 items-center rounded-full border border-black/10 bg-[#f3f4f6]/90 px-2 shadow-sm backdrop-blur-md [@media(max-width:600px)]:flex">
      {sections.map(({ id, label }) => <a key={id} href={`#${id}`} aria-label={label} aria-current={id === current ? "location" : undefined}
        className="group grid size-9 place-items-center rounded-full">
        <span aria-hidden="true" className="h-[6px] w-[6px] rounded-full bg-black/20 transition-[width,background-color] group-aria-[current=location]:w-5 group-aria-[current=location]:bg-[#ff483c] motion-reduce:transition-none" />
      </a>)}
    </nav>
  </>;
}
