import Image from "next/image";
import Link from "next/link";
import "../home/home.css";

export function ExhibitionHeader({ active }: { active?: "about" | "designers" }) {
  return (
    <header className={`exhibition-header${active ? " exhibition-header-inner" : ""}`}>
      <Link className="exhibition-logo" href="/home" aria-label="졸업전시회 홈">
        {"c:\\> deploy"}
      </Link>
      <nav className="exhibition-navigation" aria-label="주 메뉴">
        <Link href="/about" aria-current={active === "about" ? "page" : undefined}>
          {active === "about" ? "> About" : "About"}
        </Link>
        <Link href="/designers" aria-current={active === "designers" ? "page" : undefined}>
          {active === "designers" ? "> Designers" : "Designers"}
        </Link>
        {["Projects", "Behind"].map((label) => (
          <button key={label} type="button" disabled title="준비 중">{label}</button>
        ))}
      </nav>
      <button className="exhibition-guestbook" type="button" disabled title="준비 중">
        Guest Book [28]
      </button>
    </header>
  );
}

export function ExhibitionFooter() {
  return (
    <footer className="exhibition-footer">
      <div className="exhibition-socials" aria-label="전시회 채널">
        <Image src="/images/shared/footer-kjdc.png" width={34} height={34} alt="KJDC" />
        <Image src="/images/shared/footer-youtube.svg" width={32} height={32.0095} alt="YouTube" />
        <Image src="/images/shared/footer-instagram.svg" width={32} height={32.0094} alt="Instagram" />
      </div>
      <div className="exhibition-copyright">
        <p>제19회 국립공주대학교 천안공과대학 디자인컨버전스학과 졸업전시회</p>
        <p>ⓒ 2026. Kongju National University. All Rights Reserved.</p>
      </div>
    </footer>
  );
}
