import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import ExhibitionHeader from "@/components/layout/exhibition-header";
import { ExhibitionFooter } from "@/components/layout/exhibition-footer";
import { getDesignerDetail } from "@/data/repositories/designers";
import type { DesignerProfile } from "@/types/designers";
import BoothCarousel from "./_components/booth-carousel";
import ProfileImage from "./_components/profile-image";
import ProfileLoadError from "./_components/profile-load-error";
import "./profile.css";

type Props = { params: Promise<{ designerId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { designerId } = await params;
  try {
    const designer = await getDesignerDetail(designerId);
    return { title: designer?.name ?? "Designer" };
  } catch {
    return { title: "Designer" };
  }
}

export default function DesignerProfilePage({ params }: Props) {
  return (
    <div className="designer-profile-page">
      <a className="exhibition-skipLink" href="#designer-profile">
        본문으로 이동
      </a>
      <ExhibitionHeader active="designers" />
      <main className="designer-profile-main relative overflow-clip px-[100px] pt-[var(--profile-top)] pb-[112px] [--profile-top:110px] [@media(max-width:1100px)]:px-10 [@media(max-width:700px)]:px-6 [@media(max-width:700px)]:pb-16 [@media(max-width:700px)]:[--profile-top:48px]" id="designer-profile">
        <Suspense fallback={<ProfilePlaceholder />}>
          <ProfileContent params={params} />
        </Suspense>
      </main>
      <ExhibitionFooter />
    </div>
  );
}

function ProfileBreadcrumb({ major }: { major?: DesignerProfile["major"] }) {
  return (
    <nav className="designer-profile-breadcrumb" aria-label="디자이너 경로">
      <Image
        src="/images/designers/title-dots.svg"
        width={68}
        height={12}
        alt=""
        aria-hidden="true"
      />
      <Link href="/designers">Designer</Link>
      {major && (
        <>
          <span className="designer-profile-chevron" aria-hidden="true">
            <Image
              src="/images/designers/detail/breadcrumb-arrow.svg"
              width={10.515}
              height={10.515}
              alt=""
            />
          </span>
          <span className="designer-profile-major">
            {major === "VISUAL" ? "시각디자인 심화" : "제품디자인 심화"}
          </span>
        </>
      )}
    </nav>
  );
}

function ProfilePlaceholder() {
  return (
    <div
      className="designer-profile-content"
      role="status"
      aria-label="디자이너 정보 불러오는 중"
    >
      <ProfileBreadcrumb />
      <div className="designer-profile-loading" aria-hidden="true">
        <div />
        <div />
        <div />
      </div>
    </div>
  );
}

async function ProfileContent({ params }: Props) {
  await connection();
  const { designerId } = await params;
  let designer: DesignerProfile | null;
  try {
    designer = await getDesignerDetail(designerId);
  } catch (error) {
    console.error("Failed to load designer profile", error);
    return <ProfileLoadError />;
  }
  if (!designer) notFound();

  return (
    <>
      <div
        className="designer-profile-watermark pointer-events-none absolute top-[var(--profile-top)] -right-[53px] aspect-square w-[min(68vw,662px)] [@media(max-width:700px)]:right-auto [@media(max-width:700px)]:left-[46%] [@media(max-width:700px)]:w-[min(94vw,554px)] [@media(max-width:700px)]:-translate-x-1/2"
        aria-hidden="true"
      >
        <ProfileImage
          className="object-contain opacity-5"
          src={designer.image}
          fallback="/images/designers/identity-placeholder.png"
          fill
          alt=""
          sizes="(max-width: 700px) min(94vw, 554px), min(68vw, 662px)"
        />
      </div>
      <div className="designer-profile-content">
        <ProfileBreadcrumb major={designer.major} />
        <header className="designer-profile-name">
          <h1>{designer.name}</h1>
          <p>{designer.englishName}</p>
        </header>
        <section
          className="designer-profile-section designer-profile-introduction"
          aria-labelledby="profile-introduce"
        >
          <h2 id="profile-introduce">Introduce</h2>
          <p className="whitespace-pre-line break-words">
            {designer.description || "소개 준비 중입니다."}
          </p>
        </section>
        <section
          className="designer-profile-section designer-profile-contact"
          aria-labelledby="profile-contact"
        >
          <h2 id="profile-contact">Contact</h2>
          {designer.contacts.length ? (
            <address>
              {designer.contacts.map((contact) =>
                contact.href ? (
                  <a
                    key={contact.id}
                    href={contact.href}
                    target={
                      /^https?:/i.test(contact.href) ? "_blank" : undefined
                    }
                    rel={
                      /^https?:/i.test(contact.href) ? "noreferrer" : undefined
                    }
                  >
                    {contact.label}
                  </a>
                ) : (
                  <span className="break-all" key={contact.id}>
                    {contact.label}
                  </span>
                ),
              )}
            </address>
          ) : (
            <p>등록된 연락처가 없습니다.</p>
          )}
        </section>
        <section
          className="designer-profile-section designer-profile-projects"
          aria-labelledby="profile-projects"
        >
          <h2 id="profile-projects">Project</h2>
          {designer.projects.length ? (
            <ul>
              {designer.projects.map((project) => (
                <li key={project.id}>
                  <Link
                    className="designer-profile-project"
                    href={`/projects/${project.id}`}
                    aria-label={`${project.title} 프로젝트 상세 보기`}
                  >
                    <ProfileImage
                      src={
                        project.thumbnail ??
                        "/images/shared/image-placeholder.png"
                      }
                      width={164}
                      height={123}
                      sizes="(max-width: 700px) calc(50vw - 48px), 164px"
                      alt={`${project.title} 작품`}
                    />
                    <span>{project.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>등록된 프로젝트가 없습니다.</p>
          )}
        </section>
        <section
          className="designer-profile-section designer-profile-booth"
          aria-labelledby="profile-booth"
        >
          <h2 id="profile-booth">Booth Photo</h2>
          {designer.boothPhotos.length > 0 ? (
            <BoothCarousel
              key={designer.boothPhotos
                .map((photo) => photo.projectId)
                .join(",")}
              photos={designer.boothPhotos}
            />
          ) : (
            <div className="grid aspect-[1240/675] max-h-[max(120px,calc(100svh-160px))] w-full place-items-center bg-[#e8eaed] text-sm text-[#726e67]" role="img" aria-label="부스 사진 준비 중">
              Coming Soon
            </div>
          )}
        </section>
      </div>
    </>
  );
}
