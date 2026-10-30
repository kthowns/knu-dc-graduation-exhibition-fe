"use client";

import { useRouter } from "next/navigation";

export default function ProfileLoadError() {
  const router = useRouter();
  return (
    <div className="relative flex min-h-80 flex-col items-center justify-center gap-6 text-center" role="alert">
      <p>디자이너 정보를 불러오지 못했습니다.</p>
      <button type="button" className="cursor-pointer rounded-lg border border-current px-4 py-2 text-[var(--label-off)] focus-visible:outline-2 focus-visible:outline-offset-4" onClick={() => router.refresh()}>다시 불러오기</button>
    </div>
  );
}
