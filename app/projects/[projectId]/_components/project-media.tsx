"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ProjectFile } from "@/types/projects";
import ImagePreview from "@/components/image-preview";

export default function ProjectMedia({ files, title, boothImageUrl }: { files: ProjectFile[]; title: string; boothImageUrl: string | null }) {
  return <section aria-label="프로젝트 미디어" tabIndex={0} className="h-[calc(100svh-100px)] min-h-[500px] min-w-0 overflow-y-auto pt-[100px] pr-6 pb-[100px] [scrollbar-color:#726e678c_#e5e5e5] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:-outline-offset-2 [@media(max-width:1100px)]:h-auto [@media(max-width:1100px)]:min-h-0 [@media(max-width:1100px)]:overflow-visible [@media(max-width:1100px)]:p-0">
    <ImagePreview selector=".project-previewable-image" />
    <div className="flex min-w-0 flex-col gap-[100px] [@media(max-width:1100px)]:gap-12 [@media(max-width:700px)]:gap-8">
      {files.map((file, index) => file.fileType === "VIDEO"
        ? <div key={file.id} className="aspect-[715/500] w-full bg-[#e8eaed]">
            {file.embedUrl ? <ProjectVideo src={file.embedUrl} title={title} />
              : <div className="grid h-full place-items-center"><a href={file.url} target="_blank" rel="noopener noreferrer" className="text-[var(--label-off)] underline focus-visible:outline-2 focus-visible:outline-offset-4">작품 영상 보기 ↗</a></div>}
          </div>
        : <ProjectImage key={`${file.id}:${file.url}`} url={file.url} alt={`${title} 상세 이미지 ${index + 1}`} eager={index === 0} />)}
      {boothImageUrl && <figure className="m-0 min-w-0" aria-label="부스 사진">
        <figcaption className="mb-4 text-[18px] leading-8 font-semibold text-[var(--label-off)]">Booth Photo</figcaption>
        <ProjectImage key={boothImageUrl} url={boothImageUrl} alt={`${title} 부스 사진`} eager={files.length === 0} />
      </figure>}
      {!files.length && !boothImageUrl && <MediaPlaceholder label="작품 이미지와 영상을 준비 중입니다." />}
    </div>
  </section>;
}

function ProjectVideo({ src, title }: { src: string; title: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    element.contentWindow?.location.replace(src);
    // Activity keeps the page DOM when navigating away; unload the player to stop audio.
    return () => { element.contentWindow?.location.replace("about:blank"); };
  }, [src]);
  return <iframe ref={frame} src={src} title={`${title} 작품 영상`} className="size-full border-0" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />;
}

function MediaPlaceholder({ label }: { label: string }) {
  return <div className="grid aspect-[715/500] w-full place-items-center bg-[#e8eaed] p-6 text-center text-sm leading-6 text-[#726e67]" role="img" aria-label={label}>{label}</div>;
}

function ProjectImage({ url, alt, eager }: { url: string; alt: string; eager: boolean }) {
  const [failed, setFailed] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 716, height: 1000 });
  if (failed) return <MediaPlaceholder label="작품 이미지를 불러오지 못했습니다." />;
  return <Image src={url} width={dimensions.width} height={dimensions.height} unoptimized
    alt={alt} loading={eager ? "eager" : "lazy"}
    onLoad={event => {
      const image = event.currentTarget;
      if (image.naturalWidth && image.naturalHeight) setDimensions({ width: image.naturalWidth, height: image.naturalHeight });
    }}
    onError={() => setFailed(true)} className="project-previewable-image block h-auto w-full" />;
}
