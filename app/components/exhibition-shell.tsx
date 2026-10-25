import Image from "next/image";
import Link from "next/link";
import "../home/home.css";

export function ExhibitionHeader({ active }: { active?: "about" }) {
  return (
    <header className={`exhibition-header${active ? " exhibition-header-inner" : ""}`}>
      <Link className="exhibition-logo" href="/home" aria-label="졸업전시회 홈">
        {"c:\\> deploy"}
      </Link>
      <nav className="exhibition-navigation" aria-label="주 메뉴">
        <Link href="/about" aria-current={active === "about" ? "page" : undefined}>
          {active === "about" ? "> About" : "About"}
        </Link>
        {["Designers", "Projects", "Behind"].map((label) => (
          <button key={label} type="button" disabled title="준비 중">{label}</button>
        ))}
      </nav>
      <button className="exhibition-guestbook" type="button" disabled title="준비 중">
        Guest Book [28]
      </button>
    </header>
  );
}

export function ExhibitionFooter({ about = false }: { about?: boolean }) {
  const assets = about ? "/assets/about" : "/assets";
  return (
    <footer className="exhibition-footer">
      <div className="exhibition-socials" aria-label="전시회 채널">
        <Image src={`${assets}/footer-kjdc.png`} width={46} height={45} alt="KJDC" />
        <Image src={`${assets}/footer-youtube.svg`} width={32} height={32.0095} alt="YouTube" />
        <Image src={`${assets}/footer-instagram.svg`} width={32} height={32.0094} alt="Instagram" />
      </div>
      <div className="exhibition-copyright">
        <p>제19회 국립공주대학교 천안공과대학 디자인컨버전스학과 졸업전시회</p>
        <p>ⓒ 2026. Kongju National University. All Rights Reserved.</p>
      </div>
    </footer>
  );
}
