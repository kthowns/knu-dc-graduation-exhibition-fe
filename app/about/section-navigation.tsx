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

  return (
    <nav className="about-section-navigation" aria-label="About 섹션 이동">
      <Image src={`/images/about/section-${current}.svg`} width={12} height={124} alt="" aria-hidden="true" />
      {sections.map(({ id, label }, index) => (
        <a key={id} href={`#${id}`} aria-label={label} aria-current={id === current ? "location" : undefined} style={{ top: index * 28 - 6 }}>
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}
