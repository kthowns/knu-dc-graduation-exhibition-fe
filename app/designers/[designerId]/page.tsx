import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ExhibitionHeader from "@/components/layout/exhibition-header";
import { ExhibitionFooter } from "@/components/layout/exhibition-footer";
import { designers } from "@/app/designers/_data/sample-designers";
import { introduction, projects, sampleContact } from "./_data/profile-data";
import "./profile.css";

type Props = { params: Promise<{ designerId: string }> };

export function generateStaticParams() {
  return designers.map((designer) => ({ designerId: designer.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { designerId } = await params;
  const designer = designers.find((item) => item.id === designerId);
  return { title: `${designer?.name ?? "디자이너를 찾을 수 없습니다"} | c:\\> deploy` };
}

export default function DesignerProfile({ params }: Props) {
  return (
    <div className="designer-profile-page">
      <a className="exhibition-skipLink" href="#designer-profile">본문으로 이동</a>
      <ExhibitionHeader active="designers" />
      <main className="designer-profile-main" id="designer-profile">
        <Image className="designer-profile-watermark" src="/images/designers/detail/identity.png" width={990} height={990} alt="" aria-hidden="true" preload />
        <Suspense fallback={<ProfilePlaceholder />}>
          <ProfileContent params={params} />
        </Suspense>
      </main>
      <ExhibitionFooter />
    </div>
  );
}

function ProfilePlaceholder() {
  return (
    <div className="designer-profile-content" role="status" aria-label="디자이너 정보 불러오는 중">
      <nav className="designer-profile-breadcrumb" aria-label="디자이너 경로">
        <Image src="/images/designers/title-dots.svg" width={68} height={12} alt="" aria-hidden="true" />
        <Link href="/designers">Designer</Link>
      </nav>
      <div className="designer-profile-loading" aria-hidden="true">
        <div />
        <div />
        <div />
      </div>
    </div>
  );
}

async function ProfileContent({ params }: Props) {
  const { designerId } = await params;
  const designer = designers.find((item) => item.id === designerId);
  if (!designer) notFound();

  return (
    <div className="designer-profile-content">
          <nav className="designer-profile-breadcrumb" aria-label="디자이너 경로">
            <Image src="/images/designers/title-dots.svg" width={68} height={12} alt="" aria-hidden="true" />
            <Link href="/designers">Designer</Link>
            <span className="designer-profile-chevron" aria-hidden="true">
              <Image src="/images/designers/detail/breadcrumb-arrow.svg" width={10.515} height={10.515} alt="" />
            </span>
            <span className="designer-profile-major">{designer.major === "VISUAL" ? "시각디자인 심화" : "제품디자인 심화"}</span>
          </nav>

          <header className="designer-profile-name">
            <h1>{designer.name}</h1>
            <p>{designer.englishName}</p>
          </header>

          <section className="designer-profile-section designer-profile-introduction" aria-labelledby="profile-introduce">
            <h2 id="profile-introduce">Introduce</h2>
            <p>{introduction}</p>
          </section>

          <section className="designer-profile-section designer-profile-contact" aria-labelledby="profile-contact">
            <h2 id="profile-contact">Contact</h2>
            {designer.id === "sample-1" ? (
              <address>
                <a href={`mailto:${sampleContact.email}`}>{sampleContact.email}</a>
                <a href={`https://www.instagram.com/${sampleContact.instagram}/`} target="_blank" rel="noreferrer">@{sampleContact.instagram}</a>
              </address>
            ) : <p>연락처 준비 중</p>}
          </section>

          <section className="designer-profile-section designer-profile-projects" aria-labelledby="profile-projects">
            <h2 id="profile-projects">Project</h2>
            <ul>
              {projects.map((project) => (
                <li key={project.id}>
                  <a className="designer-profile-project" href={project.image} target="_blank" rel="noreferrer" aria-label={`${project.title} 작품 이미지 새 창에서 보기`}>
                    <Image src={project.image} width={164} height={123} alt={`${project.title} 작품`} />
                    <span>{project.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className="designer-profile-section designer-profile-booth" aria-labelledby="profile-booth">
            <h2 id="profile-booth">Booth Photo</h2>
            <div className="designer-profile-booth-placeholder" role="img" aria-label="부스 사진 준비 중">Coming Soon</div>
          </section>
        </div>
  );
}
