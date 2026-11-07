import Image from "next/image";
import ImagePreview from "@/components/image-preview";
import InvitationVideo from "./invitation-video";
import WelcomeCampusMap from "./campus-map";
import WelcomeSectionScroll from "./section-scroll";
import WelcomeSectionNavigation from "./section-navigation";

const section = "welcome-section relative flex h-svh min-h-0 snap-start snap-always items-center overflow-clip py-4 box-border [@media(max-width:600px)]:py-8";
const container = "welcome-container mx-auto w-[calc(100%-200px)] max-w-[1240px] min-w-0 shrink-0 origin-center [transform:scale(var(--section-scale,1))] [@media(max-width:1200px)]:w-[calc(100%-120px)] [@media(max-width:900px)]:w-[calc(100%-80px)] [@media(max-width:600px)]:w-[calc(100%-48px)]";
const heading = "m-0 text-[32px] leading-[54px] font-bold tracking-[-0.32px] text-[var(--label-off)] [@media(max-width:600px)]:text-[28px] [@media(max-width:600px)]:leading-[42px]";

// Independent invitation content, separate from the main About page.
export default function WelcomeContent() {
  return <div className={mobileLayout}>
    <WelcomeSectionScroll />
    <ImagePreview selector=".welcome-poster img, .welcome-campus-map" />
    <WelcomeSectionNavigation />
    <section className={section} id="welcome-introduction" aria-labelledby="welcome-title">
      <div className={`${container} grid grid-cols-[minmax(0,715fr)_minmax(0,400fr)] items-center gap-16 [@media(max-width:1200px)]:gap-[60px] [@media(max-width:900px)]:grid-cols-1 [@media(max-width:900px)]:gap-8 [@media(max-width:600px)]:[transform:none]`}>
        <div className="relative aspect-[715/446] w-full min-w-0 [@media(max-width:600px)]:ml-[calc((100%-100vw)/2)] [@media(max-width:600px)]:aspect-auto [@media(max-width:600px)]:w-screen">
          <InvitationVideo />
        </div>
        <div className="welcome-introduction-copy-frame min-w-0 max-w-[400px] [@media(max-width:900px)]:max-w-[480px] [@media(max-width:600px)]:max-w-full [@media(max-width:600px)]:text-[clamp(12px,min(4vw,2svh),16px)] [overflow-wrap:anywhere]">
          <div className="welcome-introduction-copy origin-top-left [transform:scale(var(--welcome-copy-scale,1))] [&>p]:break-keep [&>p]:[overflow-wrap:normal]">
          <h1 id="welcome-title" className="m-0 text-[46px] leading-[22px] font-extrabold text-[var(--label-off)] [font-family:var(--font-orbitron),sans-serif] [@media(max-width:600px)]:text-[2.375em] [@media(max-width:600px)]:leading-none">{"c:\\> deploy"}</h1>
          <h2 className="mt-10 mb-0 text-2xl leading-[40px] font-bold tracking-[-0.192px] text-black [@media(max-width:600px)]:mt-[1.25em] [@media(max-width:600px)]:text-[1.375em] [@media(max-width:600px)]:leading-[1.5]">2026 공주대학교<br />디자인컨버전스학과 졸업전시회</h2>
          <p className="mt-2 mb-0 text-base leading-6 [@media(max-width:600px)]:mt-[1em] [@media(max-width:600px)]:text-[1em] [@media(max-width:600px)]:leading-[1.5]">졸업전시를 준비하며 쌓아 온 작업과 기록(ARCHIVE)을 전시라는 실제 공간에 배포(deploy)하는 과정을 의미합니다.</p>
          <p className="mt-6 mb-0 text-base leading-6 [@media(max-width:600px)]:mt-[1.5em] [@media(max-width:600px)]:text-[1em] [@media(max-width:600px)]:leading-[1.5]">축적한 경험과 결과물을 세상에 배포하는 순간 최초의 빌드로서 각자의 방향으로 나아가는 되돌릴 수 없는 새로운 시작입니다.</p>
          </div>
        </div>
      </div>
    </section>

    <section className={section} id="welcome-schedule" aria-labelledby="welcome-schedule-title">
      <div className={`${container} grid grid-cols-2 items-center gap-16 [@media(max-width:1200px)]:gap-10 [@media(max-width:900px)]:grid-cols-1 [@media(max-width:900px)]:gap-8`}>
        <div className="welcome-schedule-copy min-w-0">
          <h2 id="welcome-schedule-title" className={heading}>졸업전시회 일정</h2>
          <dl className="mt-[36px] mb-0 text-[14px] leading-[22px] font-normal tabular-nums [font-family:var(--font-pretendard),sans-serif] [@media(max-width:600px)]:text-xs">
            <div className="grid grid-cols-[72px_minmax(0,1fr)] items-start gap-4 [@media(max-width:600px)]:gap-3">
              <dt className="w-fit border border-[#111318] px-1 whitespace-nowrap">오프닝</dt>
              <dd className="m-0 min-w-0 [overflow-wrap:anywhere]">
                <p className="m-0">2026. 11. 12(목) 16시</p>
                <p className="mt-1 mb-0 text-xs leading-[22px]">※ 오프닝 당일은 16:00–18:00에만 관람 가능합니다.</p>
              </dd>
            </div>
            <div className="mt-10 grid grid-cols-[72px_minmax(0,1fr)] items-start gap-4 [@media(max-width:600px)]:gap-3">
              <dt className="w-fit border border-[#111318] px-1 whitespace-nowrap">전시 기간</dt>
              <dd className="m-0 min-w-0 [overflow-wrap:anywhere]">
                <p className="m-0">2026. 11. 12(목) - 11. 18(수)</p>
                <dl className="mt-4 mb-0">
                  <div className="grid grid-cols-[28px_minmax(0,1fr)] gap-[62px] leading-6 [@media(max-width:600px)]:gap-7"><dt>평일</dt><dd className="m-0">09:00 - 18:00</dd></div>
                  <div className="grid grid-cols-[28px_minmax(0,1fr)] gap-[62px] leading-6 [@media(max-width:600px)]:gap-7"><dt>주말</dt><dd className="m-0">09:00 - 18:00</dd></div>
                </dl>
              </dd>
            </div>
            <div className="mt-10 grid grid-cols-[72px_minmax(0,1fr)] items-start gap-4 [@media(max-width:600px)]:gap-3">
              <dt className="w-fit border border-[#111318] px-1 whitespace-nowrap">전시 장소</dt>
              <dd className="m-0 min-w-0 [overflow-wrap:anywhere]">국립공주대학교 천안공과대학 10공학관 1층 다목적홀<br />(대한민국 충청남도 천안시 서북구 천안대로 1223-24)</dd>
            </div>
            <div className="mt-10 grid grid-cols-[72px_minmax(0,1fr)] items-start gap-4 [@media(max-width:600px)]:gap-3">
              <dt className="w-fit border border-[#111318] px-1 whitespace-nowrap">인스타그램</dt>
              <dd className="m-0 min-w-0 [overflow-wrap:anywhere]"><a href="https://www.instagram.com/kjdc_c_deploy/" target="_blank" rel="noreferrer" className="text-inherit no-underline hover:text-[var(--label-off)] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-4">@kjdc_c_deploy</a></dd>
            </div>
          </dl>
        </div>
        <a href="/images/about/poster.png" target="_blank" rel="noreferrer" aria-label="졸업전시회 포스터 원본 보기" className="welcome-poster block w-[min(100%,522px,calc((100svh-32px)*522/739))] justify-self-center shadow-[4px_4px_10px_2px_#0003] outline-1 -outline-offset-1 outline-[#726e67] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-4">
          <Image src="/images/about/poster.png" width={522} height={739} sizes="(max-width: 900px) 85vw, 522px" alt="제19회 디자인컨버전스학과 졸업전시회 c:\> deploy 포스터. 2026년 11월 12일부터 18일까지, 천안캠퍼스 10공학관 1층 다목적홀." className="block h-auto w-full" />
        </a>
      </div>
    </section>

    <section className={section} id="welcome-directions" aria-labelledby="welcome-directions-title">
      <div className={`${container} grid grid-cols-[minmax(0,610fr)_minmax(0,400fr)] items-center gap-16 [@media(max-width:1200px)]:grid-cols-[1.2fr_1fr] [@media(max-width:1200px)]:gap-10 [@media(max-width:900px)]:grid-cols-1 [@media(max-width:900px)]:gap-8`}>
        <WelcomeCampusMap />
        <div className="welcome-directions-copy min-w-0">
          <h2 id="welcome-directions-title" className={heading}>오시는 길</h2>
          <address className="mt-10 text-base leading-6 not-italic">충청남도 천안시 서북구 천안대로 1223-24<br />10공학관 1층 다목적홀 (31080)</address>
          <a href="tel:0415219400" className="mt-4 flex w-fit items-center gap-[10px] text-base leading-6 text-inherit no-underline hover:text-[var(--label-off)] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-4">
            <Image src="/images/about/phone.svg" width={14.2502} height={14.25} alt="" />041-521-9400
          </a>
        </div>
      </div>
    </section>
    <section className={section} id="welcome-website" aria-labelledby="welcome-website-title">
      <div className={`${container} flex flex-col items-center text-center`}>
        <p className="mt-0 mb-4 text-xs tracking-[0.16em] text-[#726e67] [font-family:var(--font-jetbrains-mono),monospace]">GRADUATION EXHIBITION 2026</p>
        <h2 id="welcome-website-title" className={heading}>온라인에서도 만나보세요</h2>
        <p className="mt-6 mb-0 text-base leading-7 text-[#62666d]">졸업전시회 웹사이트에서<br />디자이너들의 작품과 이야기를 만나보실 수 있습니다.</p>
        {/* Full document navigation ends the standalone invitation instead of retaining it in Activity. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="mt-10 inline-flex min-h-12 max-w-full items-center justify-center gap-4 rounded-xl bg-[var(--label-off)] px-6 py-3 text-base leading-6 font-semibold text-white no-underline transition-colors hover:bg-[#e83c32] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-4 motion-reduce:transition-none">
          웹사이트 바로가기 <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  </div>;
}

const mobileLayout = `
  [@media(max-width:600px)]:[&_.welcome-introduction-copy_h1]:text-[40px]!
  [@media(max-width:600px)]:[&_.welcome-introduction-copy_h2]:mt-6!
  [@media(max-width:600px)]:[&_.welcome-introduction-copy_h2]:text-[20px]!
  [@media(max-width:600px)]:[&_.welcome-introduction-copy_p]:text-[14px]!
  [@media(max-width:600px)]:[&_.welcome-introduction-copy_p+p]:mt-3!
  [@media(max-width:600px)]:[&_.welcome-section_h2]:leading-tight!
  [@media(max-width:600px)]:[&>#welcome-schedule>.welcome-container]:grid-cols-[minmax(0,1fr)_100px]!
  [@media(max-width:600px)]:[&>#welcome-schedule>.welcome-container]:gap-x-4!
  [@media(max-width:600px)]:[&>#welcome-schedule>.welcome-container]:gap-y-7!
  [@media(max-width:600px)]:[&_.welcome-schedule-copy]:contents
  [@media(max-width:600px)]:[&_.welcome-schedule-copy>h2]:col-start-1
  [@media(max-width:600px)]:[&_.welcome-schedule-copy>h2]:row-start-1
  [@media(max-width:600px)]:[&_.welcome-schedule-copy>h2]:text-[32px]!
  [@media(max-width:600px)]:[&_.welcome-schedule-copy>h2]:max-w-[160px]
  [@media(max-width:600px)]:[&_.welcome-poster]:col-start-2
  [@media(max-width:600px)]:[&_.welcome-poster]:row-start-1
  [@media(max-width:600px)]:[&_.welcome-poster]:w-full!
  [@media(max-width:600px)]:[&_.welcome-poster]:-rotate-3
  [@media(max-width:600px)]:[&_.welcome-schedule-copy>dl]:col-span-2
  [@media(max-width:600px)]:[&_.welcome-schedule-copy>dl]:m-0!
  [@media(max-width:600px)]:[&_.welcome-schedule-copy>dl>div]:grid!
  [@media(max-width:600px)]:[&_.welcome-schedule-copy>dl>div]:grid-cols-[64px_minmax(0,1fr)]
  [@media(max-width:600px)]:[&_.welcome-schedule-copy>dl>div]:gap-3!
  [@media(max-width:600px)]:[&_.welcome-schedule-copy>dl>div]:border-t
  [@media(max-width:600px)]:[&_.welcome-schedule-copy>dl>div]:border-black/15
  [@media(max-width:600px)]:[&_.welcome-schedule-copy>dl>div]:pt-4
  [@media(max-width:600px)]:[&_.welcome-schedule-copy>dl>div+div]:mt-4!
  [@media(max-width:600px)]:[&_.welcome-schedule-copy>dl>div>dt]:border-0!
  [@media(max-width:600px)]:[&_.welcome-schedule-copy>dl>div>dt]:p-0!
  [@media(max-width:600px)]:[&_.welcome-schedule-copy>dl>div>dt]:text-[#726e67]
  [@media(max-width:600px)]:[&_.welcome-schedule-copy_dd]:text-[14px]
  [@media(max-width:600px)]:[&_.welcome-schedule-copy_dd>dl]:mt-2!
  [@media(max-width:600px)]:[&_.welcome-directions-copy]:-order-1
  [@media(max-width:600px)]:[&_.welcome-directions-copy_address]:mt-5!
  [@media(max-width:600px)]:[&_.welcome-directions-copy_address]:text-[14px]!
  [@media(max-width:600px)]:[&_.welcome-campus-map]:h-[46svh]!
  [@media(max-width:600px)]:[&_.welcome-campus-map]:rounded-2xl
  [@media(max-width:600px)]:[&_.welcome-directions-copy>a]:rounded-full
  [@media(max-width:600px)]:[&_.welcome-directions-copy>a]:border
  [@media(max-width:600px)]:[&_.welcome-directions-copy>a]:border-black/15
  [@media(max-width:600px)]:[&_.welcome-directions-copy>a]:px-4
  [@media(max-width:600px)]:[&_.welcome-directions-copy>a]:py-2
  [@media(max-width:600px)]:[&_.welcome-directions-copy>a]:text-[14px]!
  [@media(max-width:600px)]:[&>#welcome-website_a]:w-full
  [@media(max-width:600px)]:[&>#welcome-website_a]:rounded-full
  [@media(max-width:600px)]:[&>#welcome-website_a]:min-h-14
`;
