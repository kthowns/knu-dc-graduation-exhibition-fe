import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import ExhibitionHeader from "@/components/layout/exhibition-header";
import { ExhibitionFooter } from "@/components/layout/exhibition-footer";
import { getProjectDetail } from "@/data/repositories/projects";
import type { ProjectDetail } from "@/types/projects";
import ProfileImage from "@/app/designers/[designerId]/_components/profile-image";
import ProjectMedia from "./_components/project-media";
import ProjectLoadError from "./_components/project-load-error";

type Props = { params: Promise<{ projectId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { projectId } = await params;
  try {
    const project = await getProjectDetail(projectId);
    return { title: project?.title ?? "Project", description: project?.content.slice(0, 160) };
  } catch {
    return { title: "Project" };
  }
}

export default function ProjectPage({ params }: Props) {
  return <div className="min-h-svh bg-[var(--background)] text-[#111318] tracking-[0.08px] [font-family:var(--font-pretendard),Arial,sans-serif]">
    <a className="exhibition-skipLink" href="#project-detail">본문으로 이동</a>
    <ExhibitionHeader active="projects" />
    <main id="project-detail" className="min-h-[calc(100svh-100px)] px-[100px] [@media(max-width:1200px)]:px-10 [@media(max-width:1000px)]:min-h-[calc(100svh-80px)] [@media(max-width:700px)]:px-6">
      <Suspense fallback={<ProjectPlaceholder />}><ProjectContent params={params} /></Suspense>
    </main>
    <ExhibitionFooter />
  </div>;
}

function ProjectPlaceholder() {
  return <div role="status" aria-label="프로젝트 불러오는 중" className="grid min-h-[calc(100svh-100px)] grid-cols-[minmax(0,1fr)_400px] gap-[100px] pt-[100px] pb-16 [@media(max-width:1100px)]:grid-cols-1 [@media(max-width:1100px)]:gap-10 [@media(max-width:1000px)]:min-h-[calc(100svh-80px)] [@media(max-width:700px)]:pt-12">
    <div className="aspect-[715/500] bg-[#e8eaed]" aria-hidden="true" />
    <div aria-hidden="true" className="space-y-8"><div className="h-10 w-3/4 bg-[#e8eaed]" /><div className="h-8 w-1/3 bg-[#e8eaed]" /><div className="h-36 bg-[#e8eaed]" /></div>
    <span className="sr-only">프로젝트를 불러오는 중입니다.</span>
  </div>;
}

async function ProjectContent({ params }: Props) {
  await connection();
  const { projectId } = await params;
  let project: ProjectDetail | null;
  try {
    project = await getProjectDetail(projectId);
  } catch (error) {
    console.error("Failed to load project detail", error);
    return <ProjectLoadError />;
  }
  if (!project) notFound();

  return <article className="grid min-h-[max(500px,calc(100svh-100px))] grid-cols-[minmax(0,1fr)_400px] gap-[100px] [@media(max-width:1200px)]:gap-10 [@media(max-width:1100px)]:min-h-0 [@media(max-width:1100px)]:grid-cols-1 [@media(max-width:1100px)]:gap-12 [@media(max-width:1100px)]:py-16 [@media(max-width:700px)]:py-12">
    <ProjectMedia files={project.files} title={project.title} boothImageUrl={project.boothImageUrl} />
    <div className="min-w-0 self-start pt-[100px] pb-12 [@media(max-width:1100px)]:order-first [@media(max-width:1100px)]:p-0">
      <h1 className="m-0 text-2xl leading-[40px] font-bold tracking-[-0.192px] break-words text-black">{project.title}</h1>
      <Link href={`/designers/${project.designer.id}`} aria-label={`${project.designer.name} 디자이너 상세 보기`} className="mt-1 inline-flex max-w-full items-center gap-2 text-inherit no-underline hover:text-[var(--label-off)] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-4">
        <ProfileImage src={project.designer.image ?? "/images/designers/identity-placeholder.png"} fallback="/images/designers/identity-placeholder.png" width={30} height={30} unoptimized alt="" className="size-[30px] shrink-0 object-contain" />
        <span className="min-w-0 text-[18px] leading-8 font-semibold break-words [overflow-wrap:anywhere]">{project.designer.name}</span>
      </Link>
      <p className="mt-12 mb-0 text-base leading-6 whitespace-pre-line break-words [overflow-wrap:anywhere]">{project.content.trim() || "작품 설명 준비 중입니다."}</p>
      {project.hashtags.length > 0 && <ul className="mt-12 mb-0 flex list-none flex-wrap gap-x-3 gap-y-2 p-0 text-base leading-6 text-[var(--label-off)]" aria-label="프로젝트 해시태그">
        {project.hashtags.map(tag => <li key={tag.id} className="min-w-0 max-w-full break-words [overflow-wrap:anywhere]"># {tag.name}</li>)}
      </ul>}
      {project.url && <a href={project.url} target="_blank" rel="noopener noreferrer" aria-label="프로젝트 바로가기 (새 탭)" className="mt-8 inline-flex min-h-12 rounded-[10px] items-center justify-center gap-6 border border-current px-5 py-3 text-sm font-semibold text-[var(--label-off)] no-underline transition-colors hover:border-[var(--label-off)] hover:bg-[var(--label-off)] hover:text-[var(--background)] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-4 motion-reduce:transition-none">
        <span>바로가기</span><span aria-hidden="true" className="text-xl leading-6">↗</span>
      </a>}
    </div>
  </article>;
}
