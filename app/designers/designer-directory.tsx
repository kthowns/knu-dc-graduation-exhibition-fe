"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { designers, selectDesigners, type Major } from "./designers";
import DirectoryControls from "./directory-controls";

export default function DesignerDirectory() {
  const [query, setQuery] = useState("");
  const [major, setMajor] = useState<Major | "ALL">("ALL");
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const visibleDesigners = selectDesigners(designers, query, major, order);

  function reset() {
    setQuery("");
    setMajor("ALL");
    setOrder("asc");
  }

  return (
    <>
      <section className="designers-heading" aria-labelledby="designers-title">
        <div className="designers-container designers-heading-inner">
          <div className="designers-heading-title">
            <Image src="/images/designers/title-dots.svg" width={68} height={12} alt="" aria-hidden="true" />
            <h1 id="designers-title">Designers</h1>
          </div>
          <form className="designers-search" role="search" onSubmit={(event) => event.preventDefault()}>
            <label className="sr-only" htmlFor="designer-search">디자이너 이름 검색</label>
            <input id="designer-search" type="search" placeholder="검색어를 입력해주세요." value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" />
            <button type="submit" aria-label="검색">
              <Image src="/images/designers/search.svg" width={28.1143} height={28.1143} alt="" />
            </button>
          </form>
        </div>
      </section>

      <section className="designers-container designers-directory" aria-label="디자이너 목록">
        <DirectoryControls major={major} order={order} count={visibleDesigners.length} onMajorChange={setMajor} onOrderChange={setOrder} />
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">디자이너 {visibleDesigners.length}명</p>

        {visibleDesigners.length ? (
          <ul className="designers-grid">
            {visibleDesigners.map((designer) => (
              <li key={designer.id}>
                <Link className="designer-card" href={`/designers/${designer.id}`} aria-label={`${designer.name}, ${designer.major === "VISUAL" ? "시각" : "제품"} 디자인 상세 보기`}>
                  <div className="designer-folder" aria-hidden="true">
                    <Image className="designer-folder-outline" src="/images/designers/folder-outline.svg" width={330} height={242} alt="" />
                    <Image className="designer-folder-glow" src="/images/designers/folder-glow.svg" width={339} height={249} alt="" />
                    <Image className="designer-folder-active" src="/images/designers/folder-active.svg" width={330} height={242} alt="" />
                    <Image className="designer-identity" src={designer.image} width={193} height={193} alt="" />
                  </div>
                  <h2>{designer.name}</h2>
                  <p>{designer.englishName}</p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="designers-empty">
            <h2>검색 결과가 없어요.</h2>
            <p>다른 이름을 검색하거나 전공 필터를 변경해보세요.</p>
            <button type="button" onClick={reset}>전체 디자이너 보기</button>
          </div>
        )}
      </section>
    </>
  );
}
