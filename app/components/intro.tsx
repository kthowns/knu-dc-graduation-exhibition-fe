"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type AnimationEvent, type CSSProperties } from "react";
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
  const navigationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (canNavigateToHome) router.prefetch("/home");
    return () => {
      if (navigationTimer.current !== null) clearTimeout(navigationTimer.current);
    };
  }, [router, canNavigateToHome]);

  function finishIntro(event: AnimationEvent<HTMLParagraphElement>) {
    if (event.target !== event.currentTarget || event.animationName !== "terminal-type") return;
    if (navigationTimer.current !== null) return;
    navigationTimer.current = setTimeout(() => {
      if (canNavigateToHome) router.replace("/home");
      else setShowMaintenanceMessage(true);
    }, 1000);
  }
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
              <p className="terminal-message" onAnimationEnd={index === messages.length - 1 ? finishIntro : undefined}>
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
