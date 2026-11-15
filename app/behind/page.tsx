import type { Metadata } from "next";
import ExhibitionHeader from "@/components/layout/exhibition-header";
import { ExhibitionFooter } from "@/components/layout/exhibition-footer";
import BehindGallery from "./_components/behind-gallery";
import GalleryData from "./_components/gallery-data";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Behind",
  description: "제19회 디자인컨버전스학과 졸업전시회의 전경과 제작과정.",
};

export default function BehindPage() {
  return (
    <div className="min-h-svh bg-[var(--background)] text-[#111318] tracking-[0.08px] [font-family:var(--font-pretendard),Arial,sans-serif]">
      <a className="exhibition-skipLink" href="#behind">본문으로 이동</a>
      <ExhibitionHeader active="behind" />
      <main id="behind" className="pt-[100px] pb-12 [@media(max-width:1000px)]:pt-16 [@media(max-width:600px)]:pt-10">
        <Suspense fallback={<BehindGallery />}>
          <GalleryData />
        </Suspense>
      </main>
      <ExhibitionFooter />
    </div>
  );
}
