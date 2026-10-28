import Image from "next/image";
export { default as ExhibitionHeader } from "./exhibition-header";
import "../home/home.css";

export function ExhibitionFooter() {
  return (
    <footer className="exhibition-footer">
      <div className="exhibition-socials" aria-label="전시회 채널">
        <Image src="/images/shared/footer-kjdc.png" width={32} height={32} alt="KJDC" />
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
