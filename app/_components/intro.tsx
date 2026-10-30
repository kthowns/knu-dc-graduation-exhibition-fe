"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";

const messages = [
  { text: "> git pull origin graduation - 2026", delay: "1.4s", duration: "0.31185s" },
  { text: "> installing 22 designers ...... ", result: "ok", delay: "2.21185s", duration: "0.28875s" },
  { text: "> compiling projects ...... ", result: "ok", delay: "3.1006s", duration: "0.2541s" },
  { text: "> deploy complete. ", result: "welcome.", delay: "4.0547s", duration: "0.2541s" },
];

export default function Intro({ canNavigateToHome, openPages }: {
  canNavigateToHome: boolean;
  openPages: { href: string; label: string }[];
}) {
  const router = useRouter();
  const [showMaintenanceMessage, setShowMaintenanceMessage] = useState(false);
  const lastMessage = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (canNavigateToHome) router.prefetch("/home");

    const element = lastMessage.current;
    if (!element) return;
    let disposed = false;
    let navigationTimer: ReturnType<typeof setTimeout> | undefined;
    const animation = element.getAnimations().find(
      (item) => item instanceof CSSAnimation && item.animationName === "terminal-type",
    );

    function completeIntro() {
      if (disposed || navigationTimer !== undefined) return;

      // CSS 재생은 유지하고, 늦게 연결됐을 때는 종료 후 이미 지난 시간도 반영한다.
      let elapsedAfterAnimation = 0;
      if (animation) {
        const timelineTime = animation.timeline?.currentTime;
        const startTime = animation.startTime;
        const endTime = animation.effect?.getComputedTiming().endTime;
        if (typeof timelineTime === "number" && typeof startTime === "number" && typeof endTime === "number") {
          elapsedAfterAnimation = Math.max(0, (timelineTime - startTime) * animation.playbackRate - endTime);
        }
      }

      const remainingDelay = Math.max(0, 1000 - elapsedAfterAnimation);
      navigationTimer = setTimeout(() => {
        if (disposed) return;
        if (canNavigateToHome) router.replace("/home");
        else setShowMaintenanceMessage(true);
      }, remainingDelay);
    }

    if (animation) {
      // finished는 이벤트 연결 전에 끝난 애니메이션도 완료 상태로 확인할 수 있다.
      animation.finished.then(completeIntro).catch(() => {
        // 화면 이탈로 애니메이션이 취소된 경우 이동하지 않는다.
      });
    } else {
      // 애니메이션이 비활성화된 환경에서도 다음 화면으로 진행한다.
      completeIntro();
    }

    return () => {
      disposed = true;
      clearTimeout(navigationTimer);
    };
  }, [router, canNavigateToHome]);
  return (
    <main className="intro-shell">
      <div className="intro-scene">
        <div className="intro-folder" aria-hidden="true">
          <Image className="intro-folder-idle" src="/images/intro/intro-folder-outline.svg" alt="" width={212} height={155} preload />
          <Image className="intro-folder-glow" src="/images/intro/intro-folder-glow.svg" alt="" width={232} height={175} preload />
          <Image className="intro-folder-active" src="/images/intro/intro-folder-red-outline.svg" alt="" width={212} height={155} preload />
        </div>
        <h1 className="intro-label">{"c:\\> deploy"}</h1>
        <div className="intro-terminal" aria-label="Deployment progress">
          {messages.map(({ text, result, delay, duration }, index) => (
            <div
              className="terminal-row"
              key={text}
              style={{
                "--typing-delay": delay,
                "--typing-duration": duration,
                "--typing-steps": text.length + (result?.length ?? 0),
              } as CSSProperties}
            >
              <p className="terminal-message" ref={index === messages.length - 1 ? lastMessage : undefined}>
                {text}<span className="terminal-result">{result}</span>
                {index === messages.length - 1 && <span className="terminal-cursor" aria-hidden="true" />}
              </p>
            </div>
          ))}
        </div>
        {showMaintenanceMessage && (
          <section className="intro-maintenance" aria-live="polite">
            <p>현재 준비 중입니다.</p>
            {openPages.length > 0 && (
              <nav aria-label="공개된 페이지">
                {openPages.map((page) => (
                  <Link key={page.href} href={page.href}>{page.label}</Link>
                ))}
              </nav>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
