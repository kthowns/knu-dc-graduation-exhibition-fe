import type { Metadata } from "next";
import Link from "next/link";
import ExhibitionHeader from "@/components/layout/exhibition-header";

export const metadata: Metadata = {
  title: "페이지를 찾을 수 없습니다",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col bg-[var(--background)] text-[#111318] [font-family:var(--font-pretendard),Arial,sans-serif]">
      <ExhibitionHeader />
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-20 text-center">
        <p className="m-0 font-mono text-xs font-bold tracking-[0.12em] text-[var(--label-off)]">ERROR / 404</p>
        <h1 className="mt-4 mb-0 text-2xl leading-tight font-semibold tracking-[-0.04em] sm:text-4xl">
          페이지를 찾을 수 없습니다.
        </h1>
        <p className="mt-4 mb-0 text-sm leading-6 text-[#726e67] sm:text-base">
          주소를 확인하거나 처음으로 돌아가 주세요.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex min-h-12 items-center gap-6 border-b border-current py-3 text-sm font-medium text-[var(--label-off)] no-underline hover:text-[#111318] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-4"
        >
          처음으로 돌아가기 <span aria-hidden="true">↗</span>
        </Link>
      </main>
    </div>
  );
}
