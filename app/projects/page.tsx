import type { Metadata } from "next";
import { Suspense } from "react";
import ExhibitionHeader from "@/components/layout/exhibition-header";
import { ExhibitionFooter } from "@/components/layout/exhibition-footer";
import ProjectDirectory from "./_components/project-directory";
import DirectoryData from "./_components/directory-data";

export const metadata: Metadata = {
  title: "Projects",
  description: "제19회 공주대학교 디자인컨버전스학과 졸업전시회 프로젝트를 만나보세요.",
};

export default function ProjectsPage() {
  return (
    <div className="min-h-svh bg-[var(--background)] text-[#111318] tracking-[0.08px] [font-family:var(--font-pretendard),Arial,sans-serif]">
      <a className="exhibition-skipLink" href="#projects">본문으로 이동</a>
      <ExhibitionHeader active="projects" />
      <main id="projects"><Suspense fallback={<ProjectDirectory status="loading" />}><DirectoryData /></Suspense></main>
      <ExhibitionFooter />
    </div>
  );
}
