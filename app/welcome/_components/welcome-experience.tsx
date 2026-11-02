"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

// This invitation owns its intro and transition independently of the main site.
const messages = [
  { text: "> 제 19회 디자인컨버전스학과 졸업전시회", delay: "1.4s", duration: "0.31185s" },
  { text: "> 전시 준비 ......", result: " 완료", delay: "2.21185s", duration: "0.28875s" },
  { text: "> 2026. 11. 12(목) - 11. 18(수)", delay: "3.1006s", duration: "0.2541s" },
  { text: "> 여러분을 ", result: "초대합니다.", delay: "4.0547s", duration: "0.2541s" },
];

export default function WelcomeExperience({ children }: { children: ReactNode }) {
  const [showInvitation, setShowInvitation] = useState(false);
  const lastMessage = useRef<HTMLParagraphElement>(null);
  const invitation = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = lastMessage.current;
    if (!element) return;
    let disposed = false;
    let transitionTimer: ReturnType<typeof setTimeout> | undefined;
    const animation = element.getAnimations().find(
      item => item instanceof CSSAnimation && item.animationName === "welcome-terminal-type",
    );

    function completeIntro() {
      if (disposed || transitionTimer !== undefined) return;
      let elapsedAfterAnimation = 0;
      if (animation) {
        const timelineTime = animation.timeline?.currentTime;
        const startTime = animation.startTime;
        const endTime = animation.effect?.getComputedTiming().endTime;
        if (typeof timelineTime === "number" && typeof startTime === "number" && typeof endTime === "number") {
          elapsedAfterAnimation = Math.max(0, (timelineTime - startTime) * animation.playbackRate - endTime);
        }
      }
      transitionTimer = setTimeout(() => {
        if (!disposed) setShowInvitation(true);
      }, Math.max(0, 1000 - elapsedAfterAnimation));
    }

    if (animation) animation.finished.then(completeIntro).catch(() => {});
    else completeIntro();

    return () => {
      disposed = true;
      clearTimeout(transitionTimer);
    };
  }, []);

  useEffect(() => {
    if (!showInvitation) return;
    window.scrollTo(0, 0);
    invitation.current?.focus({ preventScroll: true });
  }, [showInvitation]);

  if (showInvitation) {
    return <div className="welcome-page min-h-svh bg-[var(--background)] text-[#111318] tracking-[0.08px] [font-family:var(--font-pretendard),sans-serif]">
      <main ref={invitation} id="welcome-invitation" tabIndex={-1} aria-label="졸업전시회 초대장" className="outline-none">{children}</main>
    </div>;
  }

  return <main className="welcome-intro grid h-svh min-h-0 grid-rows-[minmax(0,1fr)_auto] justify-items-center gap-[clamp(12px,3svh,32px)] overflow-clip px-4 pt-[max(16px,env(safe-area-inset-top))] pb-[max(20px,env(safe-area-inset-bottom))]" aria-label="졸업전시회 초대 인트로">
    <div className="flex w-full max-w-[284px] min-h-0 flex-col items-center self-center gap-[clamp(12px,3svh,32px)]">
      <div className="relative aspect-[210/154] w-[clamp(120px,25svh,210px)] shrink-0" aria-hidden="true">
        <Image className="absolute -top-px -left-px h-auto w-full max-w-none [animation:welcome-folder-idle_1s_ease-in-out_both] motion-reduce:animate-none motion-reduce:opacity-0" src="/images/intro/intro-folder-outline.svg" width={212} height={155} alt="" preload />
        <Image className="absolute -top-[7%] -left-[5%] h-auto w-[110%] max-w-none opacity-0 [animation:welcome-folder-active_1s_ease-in-out_both] motion-reduce:animate-none motion-reduce:opacity-100" src="/images/intro/intro-folder-glow.svg" width={232} height={175} alt="" preload />
        <Image className="absolute -top-px -left-px h-auto w-full max-w-none opacity-0 [animation:welcome-folder-active_1s_ease-in-out_both] motion-reduce:animate-none motion-reduce:opacity-100" src="/images/intro/intro-folder-red-outline.svg" width={212} height={155} alt="" preload />
      </div>
      <h1 className="m-0 w-full text-center text-[clamp(38px,11vw,46px)] leading-[22px] font-extrabold tracking-[0.08px] whitespace-nowrap text-[var(--label-off)]">{"c:\\> deploy"}</h1>
      <div className="mt-[clamp(4px,2svh,18px)] flex w-full flex-col gap-[clamp(8px,2svh,16px)] self-center text-[clamp(12px,3.5vw,14px)] leading-[22px] font-bold tracking-[0.08px] text-[#726e67] [font-family:var(--font-jetbrains-mono),var(--font-pretendard),monospace]" aria-label="초대 인사">
        {messages.map(({ text, result, delay, duration }, index) => <div key={text} className="h-[22px] w-full"
          style={{ "--typing-delay": delay, "--typing-duration": duration, "--typing-steps": text.length + (result?.length ?? 0) } as CSSProperties}>
          <p ref={index === messages.length - 1 ? lastMessage : undefined} className="m-0 w-0 overflow-hidden whitespace-nowrap [animation:welcome-terminal-type_var(--typing-duration)_steps(var(--typing-steps),end)_var(--typing-delay)_both] motion-reduce:w-full motion-reduce:animate-none">
            {text}<span className="text-[var(--label-off)]">{result}</span>
            {index === messages.length - 1 && <span aria-hidden="true" className="ml-0.5 inline-block h-3 w-[6px] align-[-1px] bg-[var(--label-off)] [animation:welcome-terminal-blink_1s_step-end_infinite] motion-reduce:animate-none" />}
          </p>
        </div>)}
      </div>
    </div>
    <Image src="/images/shared/KNU_logo.png" width={5860} height={1592} sizes="(max-width: 639px) 180px, 200px" alt="국립공주대학교 Kongju National University"
      className="h-auto w-[clamp(140px,22svh,200px)] max-w-full" preload />
  </main>;
}
