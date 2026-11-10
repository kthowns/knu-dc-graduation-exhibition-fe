"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import "./exhibition-header.css";
import { resetCurrentDirectory } from "@/lib/use-directory-navigation-key";
import GuestbookShell from "@/components/guestbook/guestbook-shell";

const menuItems = [
  { label: "About", href: "/about", key: "about" },
  { label: "Designers", href: "/designers", key: "designers" },
  { label: "Projects", href: "/projects", key: "projects" },
  { label: "Behind" },
];

export default function ExhibitionHeader({ active }: { active?: "about" | "designers" | "projects" }) {
  const [open, setOpen] = useState(false);
  const [guestbookOpen, setGuestbookOpen] = useState(false);
  const [guestbookMinimized, setGuestbookMinimized] = useState(false);
  const terminalButton = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false);
    }
    const desktop = window.matchMedia("(min-width: 1001px)");
    function onResize() { if (desktop.matches) setOpen(false); }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      desktop.removeEventListener("change", onResize);
    };
  }, [open]);

  return (
    <>
    <header ref={header} className="exhibition-header" data-menu-open={open}>
      <Link className="exhibition-logo" href="/home" aria-label="졸업전시회 홈" onClick={() => setOpen(false)}>
        {"c:\\> deploy"}
      </Link>
      <button ref={toggle} className="exhibition-menu-toggle" type="button" aria-expanded={open} aria-controls="exhibition-menu" aria-label={open ? "메뉴 닫기" : "메뉴 열기"} onClick={() => setOpen(!open)}>
        <span>{open ? "Close" : "Menu"}</span>
        <span className="exhibition-menu-symbol" aria-hidden="true"><i /><i /></span>
      </button>
      <div id="exhibition-menu" className="exhibition-menu-panel">
        <p className="exhibition-menu-caption">EXPLORE THE EXHIBITION</p>
        <nav className="exhibition-navigation" aria-label="주 메뉴">
          {menuItems.map((item, index) => {
            const content = <><span className="exhibition-menu-index" aria-hidden="true">0{index + 1}</span><span>{item.label}</span></>;
            return item.href ? (
              <Link className="before:pointer-events-none before:absolute before:-left-4 before:font-mono before:font-bold before:text-[var(--label-off)] before:opacity-0 before:transition-opacity before:duration-150 before:content-['>'] aria-[current=page]:before:opacity-100 motion-reduce:before:transition-none" key={item.label} href={item.href} aria-current={active === item.key ? "page" : undefined} onClick={() => setOpen(false)} onNavigate={() => resetCurrentDirectory(item.href)}>
                {content}<span className="exhibition-menu-arrow" aria-hidden="true">↗</span>
              </Link>
            ) : (
              <button key={item.label} type="button" disabled title="준비 중">
                {content}<span className="exhibition-menu-soon">준비 중</span>
              </button>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2 [@media(max-width:1000px)]:mt-6 [@media(max-width:1000px)]:ml-0">
          <button ref={terminalButton} className="inline-flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1 rounded border border-transparent bg-transparent px-3 py-2 text-xs leading-4 text-[var(--foreground)] [font-family:var(--font-jetbrains-mono),monospace] hover:border-[var(--label-off)] hover:bg-[#ff483c1a] hover:text-[var(--label-off)] focus-visible:text-[var(--label-off)]" type="button" aria-label="terminal 열기" aria-haspopup="dialog" onClick={() => { setOpen(false); setGuestbookMinimized(false); setGuestbookOpen(true); }}>
            <Image src="/images/guestbook/terminal.svg" width={40} height={40} alt="" aria-hidden="true" />
            <span>terminal</span>
          </button>
          <button className="inline-flex min-h-16 cursor-default flex-col items-center justify-center gap-1 rounded border border-transparent bg-transparent px-3 py-2 text-xs leading-4 text-[var(--foreground)] [font-family:var(--font-jetbrains-mono),monospace]" type="button" disabled title="준비 중" aria-label="Guest Book (준비 중)">
            <Image src="/images/guestbook/guestbook.svg" width={40} height={40} alt="" aria-hidden="true" />
            <span>Guest Book</span>
          </button>
        </div>
        <p className="exhibition-menu-footer">KJDC 19TH<br />GRADUATION EXHIBITION / 2026</p>
      </div>
    </header>
    {guestbookOpen && <GuestbookShell minimized={guestbookMinimized} onMinimize={() => setGuestbookMinimized(true)} onRestore={() => setGuestbookMinimized(false)} onClose={() => {
      setGuestbookOpen(false);
      requestAnimationFrame(() => {
        if (window.matchMedia("(max-width: 1000px)").matches) toggle.current?.focus();
        else terminalButton.current?.focus();
      });
    }} />}
    </>
  );
}
