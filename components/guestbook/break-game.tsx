"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { loadBreakGameStages } from "./break-game-data";

type Stage = Awaited<ReturnType<typeof loadBreakGameStages>>[number];
const width = 480;
const height = 320;
const paddleY = 290;
const initialPaddleWidth = 92;
const paddleGrowthPerHit = 8;
const radius = 10;
const maxHealth = 10;
const feedbackRadius = 6;
const professorSize = 68 * 0.7;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function BreakGame({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [stages, setStages] = useState<Stage[]>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  useEffect(() => {
    let active = true;
    loadBreakGameStages().then(
      (result) => { if (active) setStages(result); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [attempt]);

  return <dialog ref={dialog} aria-labelledby="break-game-title" onCancel={(event) => {
    event.preventDefault();
    onClose();
  }} className="fixed inset-0 m-auto box-border h-[min(800px,calc(100dvh-16px))] max-h-none w-[calc(100%-16px)] max-w-[1080px] overflow-auto rounded-xl border border-white/20 bg-[#17191f] p-3 text-white shadow-2xl backdrop:bg-black/65 open:flex open:flex-col sm:p-6">
    <header className="mb-4 flex items-center justify-between gap-4">
      <h2 id="break-game-title" className="text-lg font-bold">brick</h2>
      <button type="button" onClick={onClose} className="rounded border border-white/30 px-3 py-2">닫기</button>
    </header>
    {failed ? <div role="status">
      <p>교수 목록을 불러오지 못했습니다.</p>
      <button type="button" className="mt-3 underline" onClick={() => {
        setFailed(false);
        setAttempt((value) => value + 1);
      }}>다시 불러오기</button>
    </div> : !stages ? <p role="status">교수 목록을 불러오는 중…</p>
      : stages.length === 0 ? <p role="status">등록된 교수님이 없습니다.</p>
      : <Playfield stages={stages} />}
  </dialog>;
}

function Playfield({ stages }: { stages: Stage[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const keys = useRef(new Set<string>());
  const pointer = useRef<number | null>(null);
  const launch = useRef(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [round, setRound] = useState(0);
  const [hits, setHits] = useState(0);
  const [status, setStatus] = useState<"ready" | "playing" | "complete" | "lost">("ready");
  const stage = stages[stageIndex];
  const finalStage = stageIndex === stages.length - 1;
  const highPriority = stages[0].priority;
  const lowPriority = stages[stages.length - 1].priority;
  const priorityRatio = highPriority === lowPriority ? 0.5 : (stage.priority - lowPriority) / (highPriority - lowPriority);
  const feedbackInterval = 2.8 - 1.4 * priorityRatio;
  const requiredHits = Math.round(3 * 1.5 ** Math.min(stageIndex, 9)) + Math.max(0, stageIndex - 9);

  useEffect(() => {
    if (status !== "lost") return;
    const restart = window.setTimeout(() => {
      setStageIndex(0);
      setHits(0);
      setStatus("ready");
      setRound((value) => value + 1);
    }, 1600);
    return () => window.clearTimeout(restart);
  }, [status]);

  useEffect(() => {
    const surface = canvas.current;
    const context = surface?.getContext("2d");
    if (!surface || !context) return;
    const portrait = new window.Image();
    if (stage.imageUrl) {
      try {
        const { props } = getImageProps({ src: stage.imageUrl, alt: "", width: 136, height: 136 });
        portrait.src = props.src;
      } catch {
        // Keep the default sprite when the image URL is unsupported.
      }
    }
    let paddle = width / 2;
    let paddleWidth = initialPaddleWidth;
    let x = paddle;
    let y = paddleY - radius;
    let vx = 130;
    let vy = -210;
    let phase = 0;
    let submitted = 0;
    let playerHealth = maxHealth;
    let feedbackAt = feedbackInterval;
    let damageFlash = 0;
    let professorFlash = 0;
    let impact: Animation | undefined;
    let clearTime = 0;
    let cleared = false;
    let paused = false;
    const feedback: { x: number; y: number; vx: number }[] = [];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ballActive = false;
    let frame = 0;
    let lastTime = 0;
    launch.current = false;

    function draw(time: number) {
      if (!context) return;
      const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.025) : 0;
      lastTime = time;
      if (keys.current.has("ArrowLeft")) paddle -= 310 * dt;
      if (keys.current.has("ArrowRight")) paddle += 310 * dt;
      if (pointer.current !== null) paddle = pointer.current;
      paddle = clamp(paddle, paddleWidth / 2, width - paddleWidth / 2);
      if (!ballActive) {
        x = paddle;
        y = paddleY - radius;
        if (launch.current) {
          ballActive = true;
          vx = 130;
          vy = -210;
          setStatus("playing");
        }
      }
      launch.current = false;
      if (ballActive && !cleared) phase += dt;
      const targetX = width / 2 + Math.sin(phase * (1.35 + Math.min(stageIndex, 8) * 0.12)) * 142;
      const target = {
        left: targetX - professorSize / 2,
        right: targetX + professorSize / 2,
        top: 76 - professorSize / 2,
        bottom: 76 + professorSize / 2,
      };
      if (ballActive && !cleared) {
        const previousY = y;
        x += vx * dt;
        y += vy * dt;
        if (x < radius || x > width - radius) {
          x = clamp(x, radius, width - radius);
          vx = -vx;
        }
        if (y < radius) {
          y = radius;
          vy = Math.abs(vy);
        }
        if (x + radius >= target.left && x - radius <= target.right &&
            y + radius >= target.top && y - radius <= target.bottom) {
          if (vy < 0) {
            y = target.bottom + radius;
            vy = Math.abs(vy);
          } else {
            y = target.top - radius;
            vy = -Math.abs(vy);
          }
          submitted += 1;
          professorFlash = 0.24;
          setHits(submitted);
          if (submitted === requiredHits) {
            cleared = true;
            setStatus("complete");
          }
        }
        if (vy > 0 && previousY + radius <= paddleY && y + radius >= paddleY &&
            Math.abs(x - paddle) <= paddleWidth / 2 + radius) {
          y = paddleY - radius;
          vx = clamp((x - paddle) / (paddleWidth / 2), -1, 1) * 230;
          vy = -225;
        }
        if (y > height + radius) {
          ballActive = false;
          paused = true;
          setStatus("lost");
        }
      }

      if (ballActive && !cleared && !paused) {
        if (phase >= feedbackAt) {
          feedback.push({ x: targetX, y: target.bottom + feedbackRadius, vx: clamp((paddle - targetX) * 0.55, -130, 130) });
          feedbackAt = phase + feedbackInterval;
        }
        for (let index = feedback.length - 1; index >= 0; index -= 1) {
          const shot = feedback[index];
          const previousY = shot.y;
          shot.x += shot.vx * dt;
          shot.y += 155 * dt;
          if (previousY + feedbackRadius <= paddleY && shot.y + feedbackRadius >= paddleY &&
              Math.abs(shot.x - paddle) <= paddleWidth / 2 + feedbackRadius) {
            feedback.splice(index, 1);
            playerHealth -= 1;
            paddleWidth += paddleGrowthPerHit;
            paddle = clamp(paddle, paddleWidth / 2, width - paddleWidth / 2);
            damageFlash = 0.2;
            if (!reduceMotion) {
              impact?.cancel();
              impact = surface?.animate([
                { transform: "translate(0, 0)" },
                { transform: "translate(-2%, 1.5%)" },
                { transform: "translate(1.8%, -1%)" },
                { transform: "translate(-1%, 0.5%)" },
                { transform: "translate(0.5%, 0)" },
                { transform: "translate(0, 0)" },
              ], { duration: 240 });
              navigator.vibrate?.(35);
            }
            if (playerHealth === 0) {
              paused = true;
              setStatus("lost");
              break;
            }
          } else if (shot.y > height + feedbackRadius) {
            feedback.splice(index, 1);
          }
        }
      }

      context.fillStyle = "#101219";
      context.fillRect(0, 0, width, height);
      context.textAlign = "center";
      context.save();
      context.beginPath();
      context.arc(targetX, 76, professorSize / 2, 0, Math.PI * 2);
      context.clip();
      context.fillStyle = "#282c38";
      context.fillRect(target.left, target.top, professorSize, professorSize);
      if (portrait.complete && portrait.naturalWidth && portrait.naturalHeight) {
        const scale = professorSize / Math.min(portrait.naturalWidth, portrait.naturalHeight);
        const imageWidth = portrait.naturalWidth * scale;
        const imageHeight = portrait.naturalHeight * scale;
        context.drawImage(portrait, targetX - imageWidth / 2, 76 - imageHeight / 2, imageWidth, imageHeight);
      } else {
        context.fillStyle = "#adb5c7";
        context.beginPath();
        context.arc(targetX, 70, 8, 0, Math.PI * 2);
        context.fill();
        context.beginPath();
        context.ellipse(targetX, 96, 17, 15, 0, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
      professorFlash = Math.max(0, professorFlash - dt);
      if (professorFlash > 0) {
        const progress = 1 - professorFlash / 0.24;
        context.save();
        context.globalAlpha = 1 - progress;
        context.strokeStyle = "#ffd77a";
        context.lineWidth = 3;
        context.beginPath();
        context.arc(targetX, 76, professorSize / 2 + (reduceMotion ? 0 : 16 * progress), 0, Math.PI * 2);
        context.stroke();
        context.restore();
      }
      context.fillStyle = "#ff655b";
      context.fillRect(target.left, target.bottom + 6, professorSize * (1 - submitted / requiredHits), 4);
      context.fillStyle = "#fff";
      context.font = "bold 12px sans-serif";
      context.fillText(stage.name, targetX, target.bottom + 25, 140);
      damageFlash = Math.max(0, damageFlash - dt);
      const shake = reduceMotion ? 0 : Math.sin(damageFlash * 150) * (damageFlash / 0.2) * 6;
      const drawnPaddle = clamp(paddle + shake, paddleWidth / 2, width - paddleWidth / 2);
      context.fillStyle = damageFlash > 0 ? "#fff" : "#ff655b";
      context.fillRect(drawnPaddle - paddleWidth / 2, paddleY, paddleWidth, 8);
      const segmentGap = 2;
      const segmentWidth = (paddleWidth - segmentGap * (maxHealth - 1)) / maxHealth;
      for (let index = 0; index < maxHealth; index += 1) {
        context.fillStyle = index < playerHealth ? "#a6ffdb" : "#343947";
        const segmentX = drawnPaddle - paddleWidth / 2 + index * (segmentWidth + segmentGap);
        context.fillRect(segmentX, paddleY + 12, segmentWidth, 6);
      }
      context.font = "20px sans-serif";
      context.fillText("📄", x, y + 7);
      if (!cleared) {
        for (const shot of feedback) {
          context.fillStyle = "#ff473c";
          context.beginPath();
          context.moveTo(shot.x - 8, shot.y - 7);
          context.lineTo(shot.x + 8, shot.y - 7);
          context.lineTo(shot.x + 8, shot.y + 4);
          context.lineTo(shot.x + 2, shot.y + 4);
          context.lineTo(shot.x - 3, shot.y + 9);
          context.lineTo(shot.x - 3, shot.y + 4);
          context.lineTo(shot.x - 8, shot.y + 4);
          context.closePath();
          context.fill();
          context.strokeStyle = "#ffb38a";
          context.stroke();
          context.fillStyle = "#fff";
          context.font = "bold 10px monospace";
          context.fillText("!", shot.x, shot.y + 2);
        }
      } else {
        clearTime += dt;
        if (finalStage && !reduceMotion) {
          const colors = ["#a6ffdb", "#ffd77a", "#ff655b", "#b7a0ff", "#fff"];
          for (let burst = 0; burst < 7; burst += 1) {
            const age = clearTime - burst * 0.19;
            if (age < 0 || age >= 1.1) continue;
            const originX = 65 + (burst * 107) % 350;
            const originY = 50 + (burst * 73) % 210;
            context.save();
            context.globalAlpha = 1 - age / 1.1;
            for (let particle = 0; particle < 30; particle += 1) {
              const angle = particle * Math.PI / 15 + burst;
              const distance = (42 + (particle % 5) * 24) * age;
              const dx = Math.cos(angle) * distance;
              const dy = Math.sin(angle) * distance + 38 * age ** 2;
              context.fillStyle = colors[(particle + burst) % colors.length];
              context.fillRect(originX + dx, originY + dy, 4, 6);
            }
            context.restore();
          }
        } else if (!reduceMotion) {
          const progress = clamp(clearTime / 0.8, 0, 1);
          context.save();
          context.globalAlpha = 1 - progress;
          context.strokeStyle = "#a6ffdb";
          context.lineWidth = 3;
          context.beginPath();
          context.arc(targetX, 76, 36 + 92 * progress, 0, Math.PI * 2);
          context.stroke();
          for (let index = 0; index < 24; index += 1) {
            const angle = index * Math.PI / 12;
            const distance = (40 + (index % 4) * 12) * (1 + 2 * progress);
            const colors = ["#a6ffdb", "#fff", "#ffd77a", "#ff655b"];
            context.fillStyle = colors[index % colors.length];
            context.fillRect(targetX + Math.cos(angle) * distance, 76 + Math.sin(angle) * distance, 6, 6);
          }
          context.restore();
        }
        if (!finalStage) {
          context.font = "bold 28px sans-serif";
          context.fillStyle = "#a6ffdb";
          context.fillText("제출 완료!", width / 2, 184);
        }
      }
      if (!paused && (!cleared || (!reduceMotion && clearTime < (finalStage ? 2.4 : 0.8)))) {
        frame = requestAnimationFrame(draw);
      }
    }

    function resizeSurface() {
      if (!surface || !context) return;
      const scale = surface.clientWidth / width * Math.min(window.devicePixelRatio || 1, 2);
      if (scale <= 0) return;
      surface.width = Math.round(width * scale);
      surface.height = Math.round(height * scale);
      context.setTransform(surface.width / width, 0, 0, surface.height / height, 0, 0);
    }

    resizeSurface();
    const observer = new ResizeObserver(() => {
      // Resizing clears the canvas, so retain the last frame during result screens.
      if (!paused && !cleared) resizeSurface();
    });
    observer.observe(surface);
    frame = requestAnimationFrame(draw);
    const pressedKeys = keys.current;
    return () => {
      cancelAnimationFrame(frame);
      impact?.cancel();
      observer.disconnect();
      pressedKeys.clear();
      pointer.current = null;
    };
  }, [stage, stageIndex, requiredHits, feedbackInterval, finalStage, round]);

  function startOrAdvance() {
    if (status === "playing" || status === "lost") return;
    if (status === "ready") {
      launch.current = true;
    } else {
      setStageIndex(status === "complete" && stageIndex + 1 < stages.length ? stageIndex + 1 : 0);
      setHits(0);
      setStatus("ready");
      setRound((value) => value + 1);
    }
    canvas.current?.focus({ preventScroll: true });
  }

  return <div className="flex min-h-0 flex-1 flex-col">
    <p className="mb-2 shrink-0 text-sm" aria-live="polite">
      {stageIndex + 1}/{stages.length} · {stage.name} 교수님 · 제출 {hits}/{requiredHits}
    </p>
    <div className="grid min-h-0 flex-1 place-items-center [container-type:size]">
    <div className="relative w-[min(100cqw,150cqh)] overflow-hidden rounded">
    <canvas ref={canvas} width={width} height={height} tabIndex={0} aria-label="과제 제출 게임"
      aria-describedby="break-game-controls"
      className="block aspect-[3/2] h-auto w-full touch-none rounded border border-white/20 focus-visible:outline-2 focus-visible:outline-white"
      onPointerMove={(event) => {
        const rect = event.currentTarget.parentElement!.getBoundingClientRect();
        pointer.current = (event.clientX - rect.left) * width / rect.width;
      }}
      onPointerDown={(event) => {
        const rect = event.currentTarget.parentElement!.getBoundingClientRect();
        pointer.current = (event.clientX - rect.left) * width / rect.width;
        if (status === "ready") startOrAdvance();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          pointer.current = null;
          keys.current.add(event.key);
        }
        if (event.key === " ") {
          event.preventDefault();
          if (!event.repeat) startOrAdvance();
        }
      }}
      onKeyUp={(event) => keys.current.delete(event.key)}
      onBlur={() => keys.current.clear()}
    />
    {status === "ready" && <div className="pointer-events-none absolute inset-0 grid place-content-center rounded bg-black/65 px-4 text-center">
      <p className="text-base font-bold text-white sm:text-2xl">
        교수님의 피드백은 피하고,<br />과제는 튕겨서 제출하세요.
      </p>
      <p className="mt-2 text-sm font-semibold text-[#a6ffdb] sm:text-lg">졸업장은 셀프입니다!</p>
    </div>}
    {status === "complete" && finalStage && <div role="status" className="pointer-events-none absolute inset-0 grid place-content-center text-center">
      <p className="rounded-lg bg-[#101219]/85 px-5 py-3 text-3xl font-black text-[#ffd77a] shadow-[0_0_32px_#ffd77a55] sm:text-5xl">졸업 성공!</p>
    </div>}
    {status === "lost" && <div role="status" className="pointer-events-none absolute inset-0 grid place-content-center rounded bg-black/75 text-center">
      <p className="text-3xl font-bold text-[#ff655b]">졸업 실패!</p>
      <p className="mt-2 text-sm text-white">첫 스테이지로 돌아갑니다.</p>
    </div>}
    </div>
    </div>
    <div className="shrink-0">
    <p id="break-game-controls" className="my-2 text-sm text-white/75">← → 또는 마우스·터치로 이동. 스페이스로 과제 발사. 빨간 느낌표 피드백을 피하세요.</p>
    {status === "complete" && <p role="status">{finalStage ? "모든 과제 제출 완료!" : "제출 완료!"}</p>}
    {(status === "ready" || status === "complete") && <button type="button" onClick={startOrAdvance} className="mt-2 rounded bg-[#ff655b] px-4 py-2 font-semibold text-[#17191f]">
      {status === "ready" ? "과제 발사" : status === "complete" && !finalStage ? "다음 교수님" : "다시 시작"}
    </button>}
    </div>
  </div>;
}
