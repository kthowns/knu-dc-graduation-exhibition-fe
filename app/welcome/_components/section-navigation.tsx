"use client";

import { useEffect, useState } from "react";

const sections = [
  { id: "welcome-introduction", label: "전시 소개" },
  { id: "welcome-schedule", label: "전시 일정" },
  { id: "welcome-directions", label: "오시는 길" },
  { id: "welcome-website", label: "웹사이트 바로가기" },
];

export default function WelcomeSectionNavigation() {
  const [current, setCurrent] = useState("welcome-introduction");
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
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

  return <nav aria-label="초대장 섹션 이동" className="fixed top-1/2 right-2 z-10 flex -translate-y-1/2 flex-col [@media(min-width:901px)]:right-6 [@media(max-width:600px)]:top-auto [@media(max-width:600px)]:right-auto [@media(max-width:600px)]:bottom-[max(20px,env(safe-area-inset-bottom))] [@media(max-width:600px)]:left-1/2 [@media(max-width:600px)]:-translate-x-1/2 [@media(max-width:600px)]:translate-y-0 [@media(max-width:600px)]:flex-row [@media(max-width:600px)]:rounded-full [@media(max-width:600px)]:border [@media(max-width:600px)]:border-black/10 [@media(max-width:600px)]:bg-[#f3f4f6]/90 [@media(max-width:600px)]:px-2 [@media(max-width:600px)]:shadow-sm [@media(max-width:600px)]:backdrop-blur-md">
    {sections.map(({ id, label }) => <a key={id} href={`#${id}`} aria-label={label} aria-current={id === current ? "location" : undefined}
      className="group grid size-7 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-2 [@media(max-width:600px)]:size-9">
      <span aria-hidden="true" className="size-[6px] rounded-full bg-[#979797] transition-[width,background-color] group-hover:bg-[var(--label-off)] group-aria-[current=location]:bg-[var(--label-off)] motion-reduce:transition-none [@media(max-width:600px)]:group-aria-[current=location]:w-5" />
    </a>)}
  </nav>;
}
