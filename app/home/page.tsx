import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import "./home.css";
import ParticleDrift from "./particle-drift";

export const metadata: Metadata = {
  title: "c:\\> deploy | KJDC 19th Graduation Exhibition",
  description: "제19회 국립공주대학교 디자인컨버전스학과 졸업전시회. 2026년 11월 12일 — 11월 18일.",
};

export default function ExhibitionHome() {
  return (
    <div className="exhibition-home">
      <a className="exhibition-skipLink" href="#exhibition">본문으로 이동</a>
      <div className="exhibition-viewport">
        <header className="exhibition-header">
          <Link className="exhibition-logo" href="/home" aria-label="졸업전시회 홈">
            {"c:\\> deploy"}
          </Link>
          <nav className="exhibition-navigation" aria-label="주 메뉴">
            {["About", "Designers", "Projects", "Behind"].map((label) => (
              <button key={label} type="button" disabled title="준비 중">{label}</button>
            ))}
          </nav>
          <button className="exhibition-guestbook" type="button" disabled title="준비 중">
            Guest Book [28]
          </button>
        </header>

        <main className="exhibition-hero" id="exhibition">
          <ParticleDrift />
          <div className="exhibition-title">
            <p>KJDC 19th GRADUATION EXHIBITION</p>
            <h1>{"c:\\> deploy"}</h1>
          </div>
          <dl className="exhibition-dates">
            <div>
              <dt>Opening</dt>
              <dd><time dateTime="2026-11-12">2026. 11. 12</time></dd>
            </div>
            <div>
              <dt>Exhibition Dates</dt>
              <dd>
                <time dateTime="2026-11-12">2026. 11. 12</time>
                {" ~ "}
                <time dateTime="2026-11-18">2026. 11. 18</time>
              </dd>
            </div>
          </dl>
        </main>
      </div>

      <footer className="exhibition-footer">
        <div className="exhibition-socials" aria-label="전시회 채널">
          <Image src="/assets/footer-kjdc.png" width={46} height={45} alt="KJDC" />
          <Image src="/assets/footer-youtube.svg" width={32} height={32.0095} alt="YouTube" />
          <Image src="/assets/footer-instagram.svg" width={32} height={32.0094} alt="Instagram" />
        </div>
        <div className="exhibition-copyright">
          <p>제19회 국립공주대학교 천안공과대학 디자인컨버전스학과 졸업전시회</p>
          <p>ⓒ 2026. Kongju National University. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}
