import Link from "next/link";
import ExhibitionHeader from "@/components/layout/exhibition-header";
import { ExhibitionFooter } from "@/components/layout/exhibition-footer";

export default function ProjectNotFound() {
  return <div className="min-h-svh bg-[var(--background)] text-[#111318] [font-family:var(--font-pretendard),Arial,sans-serif]">
    <ExhibitionHeader active="projects" />
    <main className="flex min-h-[calc(100svh-100px)] flex-col items-center justify-center gap-6 px-6 py-16 text-center [@media(max-width:1000px)]:min-h-[calc(100svh-80px)]">
      <h1 className="m-0 text-2xl font-bold">프로젝트를 찾을 수 없습니다.</h1>
      <p className="m-0 text-[#726e67]">주소를 확인하거나 다른 프로젝트를 살펴보세요.</p>
      <Link href="/projects" className="text-[var(--label-off)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">프로젝트 목록으로</Link>
    </main>
    <ExhibitionFooter />
  </div>;
}
