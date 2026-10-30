import Image from "next/image";
import Link from "next/link";
import ExhibitionHeader from "@/components/layout/exhibition-header";
import { ExhibitionFooter } from "@/components/layout/exhibition-footer";
import "@/app/maintenance/maintenance.css";

export default function PreparationPage() {
  return (
    <div className="maintenance-shell">
      <ExhibitionHeader />
      <main className="maintenance-page" id="main-content">
        <div className="maintenance-caption" aria-hidden="true">
          <span>KJDC 19TH GRADUATION EXHIBITION</span>
          <span>COMING SOON</span>
        </div>
        <section className="maintenance-content" aria-labelledby="maintenance-title">
          <Image
            className="maintenance-folder"
            src="/images/intro/intro-folder-red-outline.svg"
            alt=""
            width={212}
            height={155}
          />
          <p className="maintenance-command" aria-hidden="true">{"> building the next chapter_"}</p>
          <h1 id="maintenance-title">현재 준비 중입니다.</h1>
          <p className="maintenance-description">
            우리의 이야기를 담을 공간을 준비하고 있습니다.<br />
            곧 새로운 모습으로 만나요.
          </p>
          <Link className="maintenance-return" href="/">
            처음으로 돌아가기 <span aria-hidden="true">↗</span>
          </Link>
        </section>
        <div className="maintenance-status" aria-hidden="true">
          <span className="maintenance-status-label"><span /> WORK IN PROGRESS</span>
          <span>{"c:\\> deploy"}</span>
        </div>
      </main>
      <ExhibitionFooter />
    </div>
  );
}
