"use client";

import { useRouter } from "next/navigation";

export default function ProjectLoadError() {
  const router = useRouter();
  return <div role="alert" className="flex min-h-[calc(100svh-100px)] flex-col items-center justify-center gap-6 py-16 text-center [@media(max-width:1000px)]:min-h-[calc(100svh-80px)]">
    <h1 className="m-0 text-2xl font-bold">프로젝트를 불러오지 못했습니다.</h1>
    <button type="button" onClick={() => router.refresh()} className="cursor-pointer rounded-lg border border-current px-4 py-2 text-[var(--label-off)] focus-visible:outline-2 focus-visible:outline-offset-4">다시 불러오기</button>
  </div>;
}
