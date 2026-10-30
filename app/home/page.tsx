import ExhibitionHeader from "@/components/layout/exhibition-header";
import { ExhibitionFooter } from "@/components/layout/exhibition-footer";
import type { Metadata } from "next";
import "./home.css";
import ParticleDrift from "./_components/particle-drift";

export const metadata: Metadata = {
  title: "KJDC 19th Graduation Exhibition",
  description: "제19회 국립공주대학교 디자인컨버전스학과 졸업전시회. 2026년 11월 12일 — 11월 18일.",
};

export default function ExhibitionHome() {
  return (
    <div className="exhibition-home">
      <a className="exhibition-skipLink" href="#exhibition">본문으로 이동</a>
      <div className="exhibition-viewport">
        <ExhibitionHeader />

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

      <ExhibitionFooter />
    </div>
  );
}
