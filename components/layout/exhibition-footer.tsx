import Image from "next/image";

import "./exhibition-footer.css";
import Link from "next/link";

export function ExhibitionFooter() {
  return (
    <footer className="exhibition-footer">
      <div className="exhibition-socials" aria-label="전시회 채널">
        <Link href="https://design.kongju.ac.kr/ZD1220/index.do" target="_blank" rel="noopener noreferrer">
          <Image src="/images/shared/footer-kjdc.png" width={32} height={32} alt="KJDC" />
        </Link>
        <Link href="https://youtube.com/@knu_designc_v?si=rOss4ZvSdsVi8PkD" target="_blank" rel="noopener noreferrer">
          <Image src="/images/shared/footer-youtube.svg" width={32} height={32.0095} alt="YouTube" />
        </Link>
        <Link href="https://www.instagram.com/kjdc_c_deploy/" target="_blank" rel="noopener noreferrer">
          <Image src="/images/shared/footer-instagram.svg" width={32} height={32.0094} alt="Instagram" />
        </Link>
      </div>
      <div className="exhibition-copyright">
        <p>제19회 국립공주대학교 천안공과대학 디자인컨버전스학과 졸업전시회</p>
        <p>ⓒ 2026. Kongju National University. All Rights Reserved.</p>
      </div>
    </footer>
  );
}
