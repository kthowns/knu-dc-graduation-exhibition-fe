"use client";
import { directoryMobileStyles } from "@/components/directory-mobile-styles";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDesignerPages } from "../_lib/use-designer-pages";
import type { PageResponse } from "@/types/api";
import type { Designer, Major } from "@/types/designers";
import DirectoryControls from "./directory-controls";
import DesignerIcon from "./designer-icon";
import { useDirectoryNavigationKey } from "@/lib/use-directory-navigation-key";

type DirectoryProps = {
  initialPage?: PageResponse<Designer>;
  status?: "loading" | "error" | "ready";
};

export default function DesignerDirectory(props: DirectoryProps) {
  const navigationKey = useDirectoryNavigationKey("/designers");
  return <DesignerDirectoryView key={navigationKey} {...props} />;
}

function DesignerDirectoryView({ initialPage, status = "ready" }: DirectoryProps) {
  const [query, setQuery] = useState("");
  const [major, setMajor] = useState<Major | "ALL">("ALL");
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [keyword, setKeyword] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setKeyword(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);
  const params = new URLSearchParams({ sort: `name,${order}` });
  if (keyword) params.set("keyword", keyword);
  if (major !== "ALL") params.set("majorType", major);
  const requestQuery = params.toString();
  const isDefault = !keyword && major === "ALL" && order === "asc";

  function reset() {
    setQuery("");
    setKeyword("");
    setMajor("ALL");
    setOrder("asc");
  }

  return (
    <div className={directoryMobileStyles}>
      <section className="designers-heading border-b border-[#726e67]" aria-labelledby="designers-title">
        <div className="designers-container w-full px-[100px] [@media(max-width:1100px)]:px-10 [@media(max-width:700px)]:px-6 directory-heading designers-heading-inner flex items-center justify-between gap-12 pt-[90px] pb-[57.24px] [@media(max-width:700px)]:flex-col [@media(max-width:700px)]:items-start [@media(max-width:700px)]:gap-6 [@media(max-width:700px)]:pt-[43.2px] [@media(max-width:700px)]:pb-[28.8px]">
          <div className="designers-heading-title flex basis-[151px] shrink-0 grow-0 flex-col items-start gap-1 [@media(max-width:700px)]:basis-auto">
            <Image src="/images/designers/title-dots.svg" width={68} height={12} alt="" aria-hidden="true" />
            <h1 id="designers-title" className="m-0 text-[28px] leading-[44px] font-bold tracking-[-0.32px] text-black [@media(max-width:700px)]:text-[26px]">Designers</h1>
          </div>
          <form className="directory-search designers-search flex h-11 w-[480px] shrink-0 items-center rounded-xl border-2 border-[var(--label-off)] px-4 py-1.5 focus-within:outline-2 focus-within:outline-[var(--label-off)] focus-within:outline-offset-4 [@media(max-width:1100px)]:w-[min(55%,480px)] [@media(max-width:700px)]:w-full" role="search" onSubmit={(event) => { event.preventDefault(); setKeyword(query.trim()); }}>
            <label className="sr-only" htmlFor="designer-search">디자이너 이름 검색</label>
            <input className="w-full min-w-0 border-0 bg-transparent text-base leading-[26px] font-semibold text-inherit outline-none placeholder:text-[#726e67] placeholder:opacity-100" id="designer-search" type="search" placeholder="어떤 디자이너를 찾으세요?" value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" />
            <button className="ml-3 grid shrink-0 cursor-pointer place-items-center border-0 bg-transparent p-0 [zoom:0.8] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-4" type="submit" aria-label="검색">
              <Image src="/images/designers/search.svg" width={28.1143} height={28.1143} alt="" />
            </button>
          </form>
        </div>
      </section>

      <section className="designers-container w-full px-[100px] [@media(max-width:1100px)]:px-10 [@media(max-width:700px)]:px-6 designers-directory pt-7 pb-8" aria-label="디자이너 목록">
        <DirectoryResults key={requestQuery} requestQuery={requestQuery} initialPage={isDefault ? initialPage : undefined} status={status} filtered={!isDefault} major={major} order={order} onMajorChange={setMajor} onOrderChange={setOrder} reset={reset} />
      </section>
    </div>
  );
}

function DirectoryResults({ requestQuery, initialPage, status, filtered, major, order, onMajorChange, onOrderChange, reset }: {
  requestQuery: string;
  initialPage?: PageResponse<Designer>;
  status: "loading" | "error" | "ready";
  filtered: boolean;
  major: Major | "ALL";
  order: "asc" | "desc";
  onMajorChange: (value: Major | "ALL") => void;
  onOrderChange: (value: "asc" | "desc") => void;
  reset: () => void;
}) {
  const router = useRouter();
  const initialError = status === "error" && !filtered;
  const { data, loading: fetching, error: fetchError, sentinel, retry } = useDesignerPages(requestQuery, initialPage, status !== "loading" && !initialError);
  const designers = data?.content ?? [];
  const loading = status === "loading" || (!initialError && fetching);
  const error = initialError || fetchError;
  return <>
    <DirectoryControls major={major} order={order} count={data?.totalElements ?? designers.length} onMajorChange={onMajorChange} onOrderChange={onOrderChange} />
        {!loading && !error && <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">디자이너 {designers.length}명</p>}

        {!data && (loading || error) ? (
          <div className="designers-empty flex min-h-[350px] flex-col items-center justify-center gap-3 text-center" role="status">
            <h2 className="m-0 text-2xl leading-normal">{loading ? "디자이너를 불러오는 중입니다." : "디자이너를 불러오지 못했습니다."}</h2>
            {error && <button className="mt-3 cursor-pointer rounded-[10px] border border-[var(--label-off)] bg-transparent px-[18px] py-2.5 text-[var(--label-off)] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-4" type="button" onClick={() => { if (initialError) router.refresh(); else void retry(); }}>다시 불러오기</button>}
          </div>
        ) : designers.length === 0 && !filtered ? (
          <div className="designers-empty flex min-h-[350px] flex-col items-center justify-center gap-3 text-center" role="status">
            <h2 className="m-0 text-2xl leading-normal">등록된 디자이너가 없습니다.</h2>
            <p className="m-0 text-[#726e67]">디자이너 정보가 등록되면 이곳에 표시됩니다.</p>
          </div>
        ) : designers.length ? (
          <ul className="designers-grid mx-auto grid max-w-[1120px] list-none grid-cols-4 gap-x-[38px] gap-y-[46px] p-0 [@media(max-width:1150px)]:max-w-[820px] [@media(max-width:1150px)]:grid-cols-3 [@media(max-width:900px)]:max-w-[520px] [@media(max-width:900px)]:grid-cols-2 [@media(max-width:520px)]:gap-x-4 [@media(max-width:520px)]:gap-y-8">
            {designers.map((designer, index) => (
              <li className="min-w-0" key={designer.id}>
                <Link className="directory-designer-card designer-card group/card mx-auto block w-[220px] max-w-full rounded-[10px] text-center text-inherit no-underline focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-8" href={`/designers/${designer.id}`} aria-label={`${designer.name}, ${designer.major === "VISUAL" ? "시각" : "제품"} 디자인 상세 보기`}>
                  <div className="designer-folder relative aspect-[330/242] w-full" aria-hidden="true">
                    <Image className="designer-folder-outline absolute top-0 left-0 h-full w-full max-w-none" src="/images/designers/folder-outline.svg" width={330} height={242} alt="" />
                    <Image className="designer-folder-glow absolute -top-[1.24%] -left-[1.52%] h-[102.9%] w-[102.73%] max-w-none opacity-0 transition-opacity duration-[160ms] ease-[ease] group-hover/card:opacity-100 group-focus-visible/card:opacity-100 motion-reduce:transition-none" src="/images/designers/folder-glow.svg" width={339} height={249} alt="" />
                    <Image className="designer-folder-active absolute top-0 left-0 h-full w-full max-w-none opacity-0 transition-opacity duration-[160ms] ease-[ease] group-hover/card:opacity-100 group-focus-visible/card:opacity-100 motion-reduce:transition-none" src="/images/designers/folder-active.svg" width={330} height={242} alt="" />
                    <DesignerIcon image={designer.image} hoverImage={designer.hoverImage} eager={index < 4} />
                  </div>
                  <h2 className="mt-2 mb-0 text-base leading-[26px] font-semibold text-[#1e1e1e] transition-colors duration-[160ms] ease-[ease] group-hover/card:text-[var(--label-off)] group-focus-visible/card:text-[var(--label-off)] motion-reduce:transition-none">{designer.name}</h2>
                  <p className="m-0 text-sm leading-[23.8px] text-[#979797]">{designer.englishName}</p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="designers-empty flex min-h-[350px] flex-col items-center justify-center gap-3 text-center">
            <h2 className="m-0 text-2xl leading-normal">검색 결과가 없어요.</h2>
            <p className="m-0 text-[#726e67]">다른 이름을 검색하거나 전공 필터를 변경해보세요.</p>
            <button className="mt-3 cursor-pointer rounded-[10px] border border-[var(--label-off)] bg-transparent px-[18px] py-2.5 text-[var(--label-off)] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-4" type="button" onClick={reset}>전체 디자이너 보기</button>
          </div>
        )}
        {data && <div ref={sentinel} className="designers-pagination min-h-12 py-6 text-center" aria-live="polite">
          {loading && <p role="status">디자이너를 더 불러오는 중입니다.</p>}
          {error && <p role="alert">다음 목록을 불러오지 못했습니다.</p>}
          {data.hasNext && <button className="cursor-pointer rounded-[10px] border border-[var(--label-off)] bg-transparent px-[18px] py-2.5 text-[var(--label-off)] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-4 disabled:cursor-wait disabled:opacity-50" type="button" disabled={loading} onClick={() => void retry()}>{error ? "다시 불러오기" : "더 보기"}</button>}
        </div>}
  </>;
}
