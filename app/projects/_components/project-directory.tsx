"use client";
import { directoryMobileStyles } from "@/components/directory-mobile-styles";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { PageResponse } from "@/types/api";
import type { Project, Hashtag } from "@/types/projects";
import { useProjectPages } from "../_lib/use-project-pages";
import HashtagStrip from "./hashtag-strip";
import { useDirectoryNavigationKey } from "@/lib/use-directory-navigation-key";

const types = [{ value: "ALL", label: "All" }, { value: "VISUAL", label: "Visual" }, { value: "INDUSTRIAL", label: "Product" }, { value: "DS", label: "Digital Space" }];
const focus = "focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-4";

type DirectoryProps = {
  initialPage?: PageResponse<Project>;
  initialTags?: PageResponse<Hashtag>;
  tagsError?: boolean;
  status?: "ready" | "loading" | "error";
};

export default function ProjectDirectory(props: DirectoryProps) {
  const navigationKey = useDirectoryNavigationKey("/projects");
  return <ProjectDirectoryView key={navigationKey} {...props} />;
}

function ProjectDirectoryView({ initialPage, initialTags, tagsError = false, status = "ready" }: DirectoryProps) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("ALL");
  const [order, setOrder] = useState("asc");
  const [tag, setTag] = useState<string | null>(null);
  const [keyword, setKeyword] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setKeyword(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);
  const params = new URLSearchParams({ sort: `title,${order}` });
  if (keyword) params.set("keyword", keyword);
  if (type !== "ALL") params.set("type", type);
  if (tag) params.set("hashtagId", tag);
  const requestQuery = params.toString();
  const isDefault = !keyword && type === "ALL" && !tag && order === "asc";

  function reset() { setQuery(""); setKeyword(""); setType("ALL"); setOrder("asc"); setTag(null); }

  return <div className={directoryMobileStyles}>
    <section className="border-b border-[#726e67]" aria-labelledby="projects-title">
      <div className="directory-heading flex items-center justify-between gap-12 px-[100px] pt-[90px] pb-[58px] [@media(max-width:1100px)]:px-10 [@media(max-width:700px)]:flex-col [@media(max-width:700px)]:items-start [@media(max-width:700px)]:gap-6 [@media(max-width:700px)]:px-6 [@media(max-width:700px)]:pt-11 [@media(max-width:700px)]:pb-7">
        <div className="flex shrink-0 flex-col items-start gap-1">
          <Image src="/images/designers/title-dots.svg" width={68} height={12} alt="" aria-hidden="true" />
          <h1 id="projects-title" className="m-0 text-[28px] leading-[44px] font-bold tracking-[-0.32px] text-black [@media(max-width:700px)]:text-[26px]">Projects</h1>
        </div>
        <form role="search" className="directory-search flex h-11 w-[480px] shrink-0 items-center rounded-xl border-2 border-[var(--label-off)] px-4 py-[6px] focus-within:outline-2 focus-within:outline-[var(--label-off)] focus-within:outline-offset-4 [@media(max-width:1100px)]:w-[min(55%,480px)] [@media(max-width:700px)]:w-full" onSubmit={(event) => { event.preventDefault(); setKeyword(query.trim()); }}>
          <label className="sr-only" htmlFor="project-search">프로젝트 제목 검색</label>
          <input id="project-search" type="search" autoComplete="off" maxLength={255} placeholder="검색어를 입력해주세요." value={query} onChange={(event) => setQuery(event.target.value)} className="w-full min-w-0 border-0 bg-transparent text-base leading-[26px] font-semibold outline-none placeholder:text-[#726e67] focus:placeholder:opacity-0" />
          <button type="submit" aria-label="검색" className={`ml-3 grid shrink-0 cursor-pointer place-items-center border-0 bg-transparent p-0 [zoom:0.8] ${focus}`}><Image src="/images/designers/search.svg" width={28.1143} height={28.1143} alt="" /></button>
        </form>
      </div>
    </section>
    <section aria-label="프로젝트 목록" className="px-[100px] pt-7 pb-8 [@media(max-width:1100px)]:px-10 [@media(max-width:700px)]:px-6">
      <div className="directory-project-controls mb-4 flex flex-wrap items-center gap-3">
        <fieldset className="m-0 flex min-w-0 max-w-full flex-wrap gap-0.5 rounded-xl border border-[#1113180a] bg-[#e8eaed] p-1">
          <legend className="sr-only">프로젝트 유형 필터</legend>
          {types.map((option) => (
            <label className="group/type relative cursor-pointer before:pointer-events-none before:absolute before:top-1/2 before:-left-px before:h-[14px] before:w-px before:-translate-y-1/2 before:bg-black/15 before:content-[''] first-of-type:before:hidden" key={option.value}>
              <input className="peer absolute size-px opacity-0" type="radio" name="project-type" autoComplete="off" value={option.value} checked={type === option.value} onChange={() => setType(option.value)} />
              <span className="grid min-h-8 min-w-[46px] place-items-center rounded-lg px-3 py-1 text-sm leading-6 font-medium text-[#62666d] transition-[background,color,box-shadow] duration-150 ease-[ease] group-hover/type:bg-[#ffffff70] group-hover/type:text-[#111318] peer-checked:bg-white peer-checked:font-semibold peer-checked:text-[#d9362c] peer-checked:shadow-[0_1px_3px_#11131814] peer-focus-visible:outline-2 peer-focus-visible:outline-[var(--label-off)] peer-focus-visible:outline-offset-2 motion-reduce:transition-none">{option.label}</span>
            </label>
          ))}
        </fieldset>
        <button type="button" onClick={() => setOrder(order === "asc" ? "desc" : "asc")} aria-label={`제목 ${order === "asc" ? "오름차순, 내림차순으로 변경" : "내림차순, 오름차순으로 변경"}`} className={`ml-auto inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-[10px] border border-[#d9dde3] bg-[#ffffff80] px-3 py-2 text-sm hover:bg-white ${focus}`}><span className="text-[var(--label-off)]" aria-hidden="true">{order === "asc" ? "↑" : "↓"}</span>제목순</button>
      </div>
      <HashtagStrip key={initialTags ? "loaded" : "pending"} initialPage={initialTags} initialError={tagsError} selected={tag} onSelect={(id) => setTag(tag === id ? null : id)} />
      <ProjectResults key={`${requestQuery}:${status}`} requestQuery={requestQuery} initialPage={isDefault ? initialPage : undefined} status={status} filtered={!isDefault} reset={reset} />
    </section>
  </div>;
}

function ProjectResults({ requestQuery, initialPage, status, filtered, reset }: {
  requestQuery: string;
  initialPage?: PageResponse<Project>;
  status: "ready" | "loading" | "error";
  filtered: boolean;
  reset: () => void;
}) {
  const router = useRouter();
  const initialError = status === "error" && !filtered;
  const { data, loading: fetching, error: fetchError, sentinel, retry } = useProjectPages(requestQuery, initialPage, status !== "loading" && !initialError);
  const projects = data?.content ?? [];
  const loading = status === "loading" || (!initialError && fetching);
  const error = initialError || fetchError;
  return <>
    {data && <p className="mb-2 text-xs text-[#62666d] [font-family:var(--font-jetbrains-mono),monospace]">{data.totalElements ?? projects.length} projects</p>}
    {!loading && !error && <p className="sr-only" role="status" aria-live="polite">프로젝트 {projects.length}개 표시</p>}
    {!data && (loading || error) ? <div className="flex min-h-[350px] flex-col items-center justify-center gap-3 text-center" role="status">
      <h2 className="m-0 text-2xl">{loading ? "프로젝트를 불러오는 중입니다." : "프로젝트를 불러오지 못했습니다."}</h2>
      {error && <button type="button" onClick={() => { if (initialError) router.refresh(); else void retry(); }} className={`cursor-pointer rounded-[10px] border border-[var(--label-off)] px-[18px] py-[10px] text-[var(--label-off)] ${focus}`}>다시 불러오기</button>}
    </div> : projects.length ? <ul className="directory-project-grid m-0 grid list-none grid-cols-4 gap-x-5 gap-y-0 p-0 [@media(max-width:1200px)]:grid-cols-3 [@media(max-width:900px)]:grid-cols-2 [@media(max-width:480px)]:grid-cols-1">
        {projects.map((project, index) => <li key={project.id} className="min-w-0">
          <Link href={`/projects/${project.id}`} aria-label={`${project.title}, ${project.designerName} 프로젝트 상세 보기`} className={`directory-project-card group block rounded-[4px] border border-transparent px-[26px] pt-6 pb-2 text-center text-inherit no-underline transition-colors hover:border-[var(--label-off)] hover:bg-[#ff483c1a] focus-visible:border-[var(--label-off)] focus-visible:bg-[#ff483c1a] motion-reduce:transition-none [@media(max-width:700px)]:px-3 ${focus}`}>
            <ProjectThumbnail key={project.thumbnailUrl} project={project} eager={index === 0} />
            <h2 className="mt-3 mb-0 text-base leading-8 font-semibold break-words text-[#1e1e1e] group-hover:text-[var(--label-off)] group-focus-visible:text-[var(--label-off)]">{project.title}</h2>
            <p className="m-0 text-sm leading-6 text-[#979797]">{project.designerName}</p>
          </Link>
        </li>)}
      </ul> : <div className="flex min-h-[350px] flex-col items-center justify-center gap-3 text-center"><h2 className="m-0 text-2xl">{filtered ? "검색 결과가 없어요." : "등록된 프로젝트가 없습니다."}</h2><p className="m-0 text-[#726e67]">{filtered ? "검색어나 필터를 변경해보세요." : "프로젝트 정보가 등록되면 이곳에 표시됩니다."}</p>{filtered && <button type="button" onClick={reset} className={`mt-3 cursor-pointer rounded-[10px] border border-[var(--label-off)] px-[18px] py-[10px] text-[var(--label-off)] ${focus}`}>전체 프로젝트 보기</button>}</div>}
    {data && <div ref={sentinel} className="min-h-12 py-6 text-center" aria-live="polite">
      {loading && <p role="status">프로젝트를 더 불러오는 중입니다.</p>}
      {error && <p role="alert">다음 목록을 불러오지 못했습니다.</p>}
      {data.hasNext && <button type="button" disabled={loading} onClick={() => void retry()} className={`cursor-pointer rounded-[10px] border border-[var(--label-off)] px-[18px] py-[10px] text-[var(--label-off)] disabled:cursor-wait disabled:opacity-50 ${focus}`}>{error ? "다시 불러오기" : "더 보기"}</button>}
    </div>}
  </>;
}

function ProjectThumbnail({ project, eager }: { project: Project; eager: boolean }) {
  const [failed, setFailed] = useState(false);
  if (!project.thumbnailUrl || failed) {
    return <div className="grid aspect-[344/256] w-full place-items-center bg-[#e8eaed] text-sm text-[#726e67]">이미지 준비 중</div>;
  }
  return <Image src={project.thumbnailUrl} unoptimized width={344} height={256} sizes="(max-width: 480px) calc(100vw - 48px), (max-width: 700px) calc((100vw - 68px) / 2), (max-width: 900px) calc((100vw - 204px) / 2), (max-width: 1100px) calc((100vw - 282px) / 3), (max-width: 1200px) calc((100vw - 402px) / 3), calc((100vw - 476px) / 4)" preload={eager} onError={() => setFailed(true)} alt={`${project.title} 작품`} className="aspect-[344/256] h-auto w-full object-cover" />;
}
