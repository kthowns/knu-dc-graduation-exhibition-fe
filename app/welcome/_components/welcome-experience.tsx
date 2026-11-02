"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

// This invitation owns its intro and transition independently of the main site.
const messages = [
  { text: "> 제19회 졸업전시회", delay: "1.4s", duration: "0.31185s" },
  { text: "> 전시를 준비했습니다. ", result: "완료", delay: "2.21185s", duration: "0.28875s" },
  { text: "> 2026. 11. 12 - 11. 18", delay: "3.1006s", duration: "0.2541s" },
  { text: "> 여러분을 정중히 ", result: "초대합니다.", delay: "4.0547s", duration: "0.2541s" },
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

  return <main className="welcome-intro flex min-h-svh justify-center px-4 pt-[32.91015625svh] pb-12" aria-label="졸업전시회 초대 인트로">
    <div className="flex w-[276px] flex-col items-center gap-10 [@media(max-width:307px)]:origin-top [@media(max-width:307px)]:scale-[0.8]">
      <div className="relative h-[154px] w-[210px] shrink-0" aria-hidden="true">
        <Image className="absolute -top-px -left-px max-w-none [animation:welcome-folder-idle_1s_ease-in-out_both] motion-reduce:animate-none motion-reduce:opacity-0" src="/images/intro/intro-folder-outline.svg" width={212} height={155} alt="" preload />
        <Image className="absolute -top-[11px] -left-[11px] max-w-none opacity-0 [animation:welcome-folder-active_1s_ease-in-out_both] motion-reduce:animate-none motion-reduce:opacity-100" src="/images/intro/intro-folder-glow.svg" width={232} height={175} alt="" preload />
        <Image className="absolute -top-px -left-px max-w-none opacity-0 [animation:welcome-folder-active_1s_ease-in-out_both] motion-reduce:animate-none motion-reduce:opacity-100" src="/images/intro/intro-folder-red-outline.svg" width={212} height={155} alt="" preload />
      </div>
      <h1 className="m-0 w-[276px] text-[46px] leading-[22px] font-extrabold tracking-[0.08px] whitespace-nowrap text-[var(--label-off)]">{"c:\\> deploy"}</h1>
      <div className="mt-[18px] flex w-[284px] flex-col gap-4 self-center text-[14px] leading-[22px] font-bold tracking-[0.08px] text-[#726e67] [font-family:var(--font-jetbrains-mono),var(--font-pretendard),monospace]" aria-label="초대 인사">
        {messages.map(({ text, result, delay, duration }, index) => <div key={text} className="h-[22px] w-full"
          style={{ "--typing-delay": delay, "--typing-duration": duration, "--typing-steps": text.length + (result?.length ?? 0) } as CSSProperties}>
          <p ref={index === messages.length - 1 ? lastMessage : undefined} className="m-0 w-0 overflow-hidden whitespace-nowrap [animation:welcome-terminal-type_var(--typing-duration)_steps(var(--typing-steps),end)_var(--typing-delay)_both] motion-reduce:w-full motion-reduce:animate-none">
            {text}<span className="text-[var(--label-off)]">{result}</span>
            {index === messages.length - 1 && <span aria-hidden="true" className="ml-0.5 inline-block h-3 w-[6px] align-[-1px] bg-[var(--label-off)] [animation:welcome-terminal-blink_1s_step-end_infinite] motion-reduce:animate-none" />}
          </p>
        </div>)}
      </div>
    </div>
  </main>;
}
