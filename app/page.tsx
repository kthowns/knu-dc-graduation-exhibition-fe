import Image from "next/image";
import type { CSSProperties } from "react";

const messages = [
  { text: "> git pull origin graduation - 2026", delay: "1.4s", duration: "0.31185s" },
  { text: "> installing 22 designers ...... ", result: "ok", delay: "2.21185s", duration: "0.28875s" },
  { text: "> compiling projects ...... ", result: "ok", delay: "3.1006s", duration: "0.2541s" },
  { text: "> deploy complete. ", result: "welcome.", delay: "4.0547s", duration: "0.2541s" },
];

export default function Home() {
  return (
    <main className="intro-shell">
      <div className="intro-scene">
        <div className="intro-folder" aria-hidden="true">
          <Image className="intro-folder-idle" src="/assets/intro-folder-outline.svg" alt="" width={212} height={155} preload />
          <Image className="intro-folder-glow" src="/assets/intro-folder-glow.svg" alt="" width={232} height={175} preload />
          <Image className="intro-folder-active" src="/assets/intro-folder-red-outline.svg" alt="" width={212} height={155} preload />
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
              <p className="terminal-message">
                {text}<span className="terminal-result">{result}</span>
                {index === messages.length - 1 && <span className="terminal-cursor" aria-hidden="true" />}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
