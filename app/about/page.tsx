import Image from "next/image";
import type { Metadata } from "next";
import { ExhibitionHeader, ExhibitionFooter } from "../components/exhibition-shell";
import SectionNavigation from "./section-navigation";
import SectionScroll from "./section-scroll";
import CampusMap from "./campus-map";
import "./about.css";

export const metadata: Metadata = {
  title: "About",
  description: "제19회 공주대학교 디자인컨버전스학과 졸업전시회 소개, 전시 일정과 오시는 길, 지도교수 및 졸업준비위원회 안내.",
};

const facultyColumns = [
  [
    { name: "이동석", field: "제품 디자인,환경 디자인", room: "306", email: "lee914@kongju.ac.kr" },
    { name: "신익수", field: "프로덕트디자인,서비스디자인", room: "309", email: "romeogt@kongju.ac.kr" },
    { name: "윤진영", field: "산업 디자인,사용자경험 디자인" },
  ],
  [
    { name: "박유선", field: "그래픽 디자인,감성 디자인", room: "305", email: "arizen@kongju.ac.kr" },
    { name: "이주회", field: "디지털공간디자인,AI기반디자인", room: "304", email: "juhaelee@kongju.ac.kr" },
  ],
  [
    { name: "이정윤", field: "시각디자인", room: "310", email: "jeoung86@kongju.ac.kr" },
    { name: "김온", field: "AI기반 디자인" },
  ],
];

const teams = [
  { name: "졸준위", members: ["김서연", "오시현", "정지윤"] },
  { name: "포스터팀", members: ["이인서", "김민경", "임채안", "최다이", "최은률"] },
  { name: "홍보팀", members: ["이은영", "나혜은", "서예진", "오지윤", "하태영"] },
  { name: "웹팀", members: ["김채린", "신민경", "정이담", "목지현"] },
  { name: "인테리어팀", members: ["이은영", "강정훈", "김훤", "임유림", "전수호"] },
];

export default function AboutPage() {
  return (
    <div className="about-page">
      <SectionScroll />
      <a className="exhibition-skipLink" href="#introduction">본문으로 이동</a>
      <ExhibitionHeader active="about" />
      <main>
        <section className="about-section about-introduction" id="introduction" aria-labelledby="about-title">
          <div className="about-container about-introduction-grid">
            <div className="about-introduction-image">
              <Image src="/images/shared/image-placeholder.png" fill sizes="(max-width: 900px) 90vw, 715px" alt="전시 소개 이미지 준비 중" preload />
            </div>
            <div className="about-introduction-copy">
              <h1 id="about-title">{"c:\\> deploy"}</h1>
              <h2>2026 공주대학교<br />디자인컨버전스학과 졸업전시회</h2>
              <p>졸업전시를 준비하며 쌓아 온 작업과 기록(ARCHIVE)을 전시라는 실제 공간에 배포(deploy)하는 과정을 의미한다.</p>
              <p>축적한 경험과 결과물을 세상에 배포하는 순간 최초의 빌드로서 각자의 방향으로 나아가는 되돌릴 수 없는 새로운 시작이다.</p>
            </div>
          </div>
          <SectionNavigation current="introduction" />
        </section>

        <section className="about-section about-schedule" id="schedule" aria-labelledby="schedule-title">
          <div className="about-container about-schedule-grid">
            <div className="about-schedule-copy">
              <h2 id="schedule-title">졸업전시회 일정</h2>
              <dl className="about-schedule-details">
                <div>
                  <dt>기간</dt>
                  <dd>
                    <p>2026. 11. 12(화) - 11. 18(수)</p>
                    <dl className="about-opening-hours">
                      <div><dt>평일</dt><dd>09:00 - 18:00</dd></div>
                      <div><dt>주말</dt><dd>09:00 - 18:00</dd></div>
                    </dl>
                  </dd>
                </div>
                <div>
                  <dt>장소</dt>
                  <dd>공주대학교 천안캠퍼스 10공학관 1층 다목적홀<br />대한민국 충청남도 천안시 서북구 천안대로 1223-24</dd>
                </div>
                <div>
                  <dt>인스타그램</dt>
                  <dd><a href="https://www.instagram.com/kjdc_c_deploy/" target="_blank" rel="noreferrer">@kjdc_c_deploy</a></dd>
                </div>
              </dl>
            </div>
            <a className="about-poster" href="/images/about/poster.png" target="_blank" rel="noreferrer" aria-label="졸업전시회 포스터 원본 보기">
              <Image src="/images/about/poster.png" width={522} height={739} sizes="(max-width: 900px) 85vw, 522px" alt="제19회 디자인컨버전스학과 졸업전시회 c:\> deploy 포스터. 2026년 11월 12일부터 18일까지, 천안캠퍼스 10공학관 1층 다목적홀." />
            </a>
          </div>
          <SectionNavigation current="schedule" />
        </section>

        <section className="about-section about-directions" id="directions" aria-labelledby="directions-title">
          <div className="about-container about-directions-grid">
            <CampusMap />
            <div className="about-directions-copy">
              <h2 id="directions-title">오시는 길</h2>
              <address>충청남도 천안시 서북구 천안대로 1223-24<br />10공학관 1층 다목적홀 (31080)</address>
              <a className="about-phone" href="tel:0415219400">
                <Image src="/images/about/phone.svg" width={14.2502} height={14.25} alt="" />
                041-521-9400
              </a>
            </div>
          </div>
          <SectionNavigation current="directions" />
        </section>

        <section className="about-section about-faculty" id="faculty" aria-labelledby="faculty-title">
          <div className="about-container">
            <h2 id="faculty-title">지도교수</h2>
            <div className="about-faculty-grid">
              {facultyColumns.map((column, index) => (
                <div className="about-faculty-column" key={index}>
                  {column.map((professor) => (
                    <article className="about-professor" key={professor.name}>
                      <h3>{professor.name} 교수님</h3>
                      <p className="about-professor-field">{`// ${professor.field}`}</p>
                      {professor.room ? (
                        <div className="about-professor-contact">
                          <p>공주대학교 천안캠<br />제 2공학관 {professor.room}호</p>
                          <a href={`mailto:${professor.email}`}>{professor.email}</a>
                        </div>
                      ) : <p className="about-professor-external">외래교수님</p>}
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <SectionNavigation current="faculty" />
        </section>

        <section className="about-section about-committee" id="committee" aria-labelledby="committee-title">
          <div className="about-container">
            <h2 id="committee-title">졸업준비위원회</h2>
            <div className="about-teams">
              {teams.map((team) => (
                <section className="about-team" key={team.name} aria-label={team.name}>
                  <h3>{team.name}</h3>
                  <ul>{team.members.map((name) => <li key={name}>{name}</li>)}</ul>
                </section>
              ))}
            </div>
          </div>
          <SectionNavigation current="committee" />
        </section>
      </main>
      <ExhibitionFooter />
    </div>
  );
}
