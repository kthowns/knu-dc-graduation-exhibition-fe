import Image from "next/image";
import ImagePreview from "@/components/image-preview";
import { Suspense } from "react";
import { FacultyContent, CommitteeContent, SectionStatus } from "./_components/api-sections";
import type { Metadata } from "next";
import ExhibitionHeader from "@/components/layout/exhibition-header";
import { ExhibitionFooter } from "@/components/layout/exhibition-footer";
import SectionNavigation from "./_components/section-navigation";
import SectionScroll from "./_components/section-scroll";
import CampusMap from "./_components/campus-map";
import "./about.css";

export const metadata: Metadata = {
  title: "About",
  description: "제19회 공주대학교 디자인컨버전스학과 졸업전시회 소개, 전시 일정과 오시는 길, 지도교수 및 졸업준비위원회 안내.",
};

export default function AboutPage() {
  return (
    <div className={`about-page ${mobileLayout}`}>
      <SectionScroll />
      <ImagePreview selector=".about-introduction-image img, .about-poster img, .about-campus-map" />
      <SectionNavigation />
      <a className="exhibition-skipLink" href="#introduction">본문으로 이동</a>
      <ExhibitionHeader active="about" />
      <main>
        <section className="about-section about-introduction" id="introduction" aria-labelledby="about-title">
          <div className="about-container about-introduction-grid">
            <div className="about-introduction-image">
              <Image src="/images/shared/image-placeholder.png" fill sizes="(max-width: 900px) 90vw, 715px" alt="전시 소개 이미지 준비 중" preload />
            </div>
            <div className="about-introduction-copy">
              <h1 id="about-title">{"c:\\> deploy"}</h1>
              <h2>2026 공주대학교<br />디자인컨버전스학과 졸업전시회</h2>
              <p>졸업전시를 준비하며 쌓아 온 작업과 기록(ARCHIVE)을 전시라는 실제 공간에 배포(deploy)하는 과정을 의미한다.</p>
              <p>축적한 경험과 결과물을 세상에 배포하는 순간 최초의 빌드로서 각자의 방향으로 나아가는 되돌릴 수 없는 새로운 시작이다.</p>
            </div>
          </div>
        </section>

        <section className="about-section about-schedule" id="schedule" aria-labelledby="schedule-title">
          <div className="about-container about-schedule-grid">
            <div className="about-schedule-copy">
              <h2 id="schedule-title">졸업전시회 일정</h2>
              <dl className="about-schedule-details mt-[36px]! text-[14px] leading-[22px] font-normal tabular-nums [font-family:var(--font-pretendard),sans-serif] [&>div]:grid [&>div]:grid-cols-[72px_minmax(0,1fr)] [&>div]:items-start [&>div]:gap-4 [&>div+div]:mt-10 [&>div>dt]:w-fit [&>div>dt]:border [&>div>dt]:border-[#111318] [&>div>dt]:px-1 [&>div>dt]:whitespace-nowrap [&>div>dd]:min-w-0 [&>div>dd]:[overflow-wrap:anywhere] [@media(max-width:600px)]:text-xs">
                <div>
                  <dt>오프닝</dt>
                  <dd>
                    <div className="text-base leading-6">2026. 11. 12(목) 16시</div>
                    <div className="mt-1 text-xs leading-[22px]">※ 오프닝 당일은 16:00–18:00에만 관람 가능합니다.</div>
                  </dd>
                </div>
                <div>
                  <dt>전시 기간</dt>
                  <dd>
                    <div className="text-base leading-6">2026. 11. 12(목) - 11. 18(수)</div>
                    <dl className="about-opening-hours mt-4! [&>div]:grid [&>div]:grid-cols-[28px_minmax(0,1fr)] [&>div]:gap-[62px] [&>div]:leading-6 [@media(max-width:600px)]:[&>div]:gap-7">
                      <div><dt>평일</dt><dd>09:00 - 18:00</dd></div>
                      <div><dt>주말</dt><dd>09:00 - 18:00</dd></div>
                    </dl>
                  </dd>
                </div>
                <div>
                  <dt>전시 장소</dt>
                  <dd><div className="text-base leading-6">국립공주대학교 천안공과대학 10공학관 1층 다목적홀</div><div className="text-xs leading-[22px]">(대한민국 충청남도 천안시 서북구 천안대로 1223-24)</div></dd>
                </div>
                <div>
                  <dt>인스타그램</dt>
                  <dd><a href="https://www.instagram.com/kjdc_c_deploy/" target="_blank" rel="noreferrer">@kjdc_c_deploy</a></dd>
                </div>
              </dl>
            </div>
            <a className="about-poster" href="/images/about/poster.png" target="_blank" rel="noreferrer" aria-label="졸업전시회 포스터 원본 보기">
              <Image src="/images/about/poster.png" width={522} height={739} sizes="(max-width: 900px) 85vw, 522px" alt="제19회 디자인컨버전스학과 졸업전시회 c:\> deploy 포스터. 2026년 11월 12일부터 18일까지, 천안캠퍼스 10공학관 1층 다목적홀." />
            </a>
          </div>
        </section>

        <section className="about-section about-directions" id="directions" aria-labelledby="directions-title">
          <div className="about-container about-directions-grid">
            <CampusMap />
            <div className="about-directions-copy">
              <h2 id="directions-title">오시는 길</h2>
              <address>충청남도 천안시 서북구 천안대로 1223-24<br />10공학관 1층 다목적홀 (31080)</address>
              <a className="about-phone" href="tel:0415219400">
                <Image src="/images/about/phone.svg" width={14.2502} height={14.25} alt="" />
                041-521-9400
              </a>
            </div>
          </div>
        </section>

        <section className="about-section about-faculty" id="faculty" aria-labelledby="faculty-title">
          <div className="about-container">
            <h2 id="faculty-title">지도교수</h2>
            <Suspense fallback={<SectionStatus>지도교수 정보를 불러오는 중입니다.</SectionStatus>}>
              <FacultyContent />
            </Suspense>
          </div>
        </section>

        <section className="about-section about-committee" id="committee" aria-labelledby="committee-title">
          <div className="about-container">
            <h2 id="committee-title">졸업준비위원회</h2>
            <Suspense fallback={<SectionStatus>졸업준비위원회 정보를 불러오는 중입니다.</SectionStatus>}>
              <CommitteeContent />
            </Suspense>
          </div>
        </section>
      </main>
      <ExhibitionFooter />
    </div>
  );
}

// Mobile composition is independent of the desktop exhibition layout.
const mobileLayout = `
  [@media(max-width:600px)]:[&_.about-container]:w-[calc(100%-48px)]!
  [@media(max-width:600px)]:[&_.about-section]:py-8!
  [@media(max-width:600px)]:[&_.about-introduction]:pt-[124px]!
  [@media(max-width:600px)]:[&_.about-introduction-grid]:gap-6!
  [@media(max-width:600px)]:[&_.about-introduction-image]:w-full!
  [@media(max-width:600px)]:[&_.about-introduction-image]:max-h-[24svh]!
  [@media(max-width:600px)]:[&_.about-introduction-image]:overflow-hidden
  [@media(max-width:600px)]:[&_.about-introduction-image]:rounded-2xl
  [@media(max-width:600px)]:[&_.about-introduction-copy_h1]:text-[40px]!
  [@media(max-width:600px)]:[&_.about-introduction-copy_h2]:mt-6!
  [@media(max-width:600px)]:[&_.about-introduction-copy_h2]:text-[20px]!
  [@media(max-width:600px)]:[&_.about-introduction-copy_p]:text-[14px]!
  [@media(max-width:600px)]:[&_.about-introduction-copy_p+p]:mt-3!
  [@media(max-width:600px)]:[&_.about-section_h2]:leading-tight!
  [@media(max-width:600px)]:[&_.about-schedule-grid]:grid-cols-[minmax(0,1fr)_100px]!
  [@media(max-width:600px)]:[&_.about-schedule-grid]:gap-x-4!
  [@media(max-width:600px)]:[&_.about-schedule-grid]:gap-y-7!
  [@media(max-width:600px)]:[&_.about-schedule-copy]:contents
  [@media(max-width:600px)]:[&_.about-schedule-copy>h2]:col-start-1
  [@media(max-width:600px)]:[&_.about-schedule-copy>h2]:row-start-1
  [@media(max-width:600px)]:[&_.about-schedule-copy>h2]:whitespace-normal!
  [@media(max-width:600px)]:[&_.about-schedule-copy>h2]:text-[32px]!
  [@media(max-width:600px)]:[&_.about-schedule-copy>h2]:max-w-[160px]
  [@media(max-width:600px)]:[&_.about-poster]:col-start-2
  [@media(max-width:600px)]:[&_.about-poster]:row-start-1
  [@media(max-width:600px)]:[&_.about-poster]:w-full!
  [@media(max-width:600px)]:[&_.about-poster]:-rotate-3
  [@media(max-width:600px)]:[&_.about-schedule-details]:col-span-2
  [@media(max-width:600px)]:[&_.about-schedule-details]:m-0!
  [@media(max-width:600px)]:[&_.about-schedule-details>div]:grid!
  [@media(max-width:600px)]:[&_.about-schedule-details>div]:grid-cols-[64px_minmax(0,1fr)]
  [@media(max-width:600px)]:[&_.about-schedule-details>div]:gap-3!
  [@media(max-width:600px)]:[&_.about-schedule-details>div]:border-t
  [@media(max-width:600px)]:[&_.about-schedule-details>div]:border-black/15
  [@media(max-width:600px)]:[&_.about-schedule-details>div]:pt-4
  [@media(max-width:600px)]:[&_.about-schedule-details>div+div]:mt-4!
  [@media(max-width:600px)]:[&_.about-schedule-details>div>dt]:border-0!
  [@media(max-width:600px)]:[&_.about-schedule-details>div>dt]:p-0!
  [@media(max-width:600px)]:[&_.about-schedule-details>div>dt]:text-[#726e67]
  [@media(max-width:600px)]:[&_.about-schedule-details_dd>.text-base]:text-[14px]!
  [@media(max-width:600px)]:[&_.about-opening-hours]:mt-2!
  [@media(max-width:600px)]:[&_.about-directions-grid]:gap-6!
  [@media(max-width:600px)]:[&_.about-directions-copy]:-order-1
  [@media(max-width:600px)]:[&_.about-directions-copy_address]:mt-5!
  [@media(max-width:600px)]:[&_.about-directions-copy_address]:text-[14px]!
  [@media(max-width:600px)]:[&_.about-campus-map]:h-[46svh]!
  [@media(max-width:600px)]:[&_.about-campus-map]:rounded-2xl
  [@media(max-width:600px)]:[&_.about-phone]:rounded-full
  [@media(max-width:600px)]:[&_.about-phone]:border
  [@media(max-width:600px)]:[&_.about-phone]:border-black/15
  [@media(max-width:600px)]:[&_.about-phone]:px-4
  [@media(max-width:600px)]:[&_.about-phone]:py-2
  [@media(max-width:600px)]:[&_.about-phone]:text-[14px]!
  [@media(max-width:600px)]:[&_.about-faculty-grid]:gap-y-6!
  [@media(max-width:600px)]:[&_.about-professor]:border-t-black/20!
  [@media(max-width:600px)]:[&_.about-professor]:pt-3!
  [@media(max-width:600px)]:[&_.about-team_h3]:text-[20px]!
`;
