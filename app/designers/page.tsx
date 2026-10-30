import type { Metadata } from "next";
import { Suspense } from "react";
import ExhibitionHeader from "@/components/layout/exhibition-header";
import { ExhibitionFooter } from "@/components/layout/exhibition-footer";
import DesignerDirectory from "./_components/designer-directory";
import DirectoryData from "./_components/directory-data";
import "./designers.css";

export const metadata: Metadata = {
  title: "Designers",
  description: "제19회 공주대학교 디자인컨버전스학과 졸업전시회 디자이너를 만나보세요.",
};

export default function DesignersPage() {
  return (
    <div className="designers-page min-h-svh bg-[var(--background)] text-[#111318] [font-family:var(--font-pretendard),Arial,sans-serif] tracking-[0.08px]">
      <a className="exhibition-skipLink" href="#designers">본문으로 이동</a>
      <ExhibitionHeader active="designers" />
      <main id="designers">
        <Suspense fallback={<DesignerDirectory status="loading" />}>
          <DirectoryData />
        </Suspense>
      </main>
      <ExhibitionFooter />
    </div>
  );
}
