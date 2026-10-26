import type { Metadata } from "next";
import { ExhibitionFooter, ExhibitionHeader } from "../components/exhibition-shell";
import DesignerDirectory from "./designer-directory";
import "./designers.css";

export const metadata: Metadata = {
  title: "Designers | c:\\> deploy",
  description: "제19회 공주대학교 디자인컨버전스학과 졸업전시회 디자이너를 만나보세요.",
};

export default function DesignersPage() {
  return (
    <div className="designers-page">
      <a className="exhibition-skipLink" href="#designers">본문으로 이동</a>
      <ExhibitionHeader active="designers" />
      <main id="designers">
        <DesignerDirectory />
      </main>
      <ExhibitionFooter />
    </div>
  );
}
