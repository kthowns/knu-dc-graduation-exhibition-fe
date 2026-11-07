"use client";

import Image from "next/image";
import { useState } from "react";

const placeholder = "/images/designers/identity-placeholder.png";

export default function DesignerIcon({
  image,
  hoverImage,
  eager = false,
}: {
  image: string;
  hoverImage?: string;
  eager?: boolean;
}) {
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const [loadedHover, setLoadedHover] = useState<string | null>(null);
  const baseImage = failedImages.includes(image) ? placeholder : image;
  const hasHover =
    baseImage !== placeholder &&
    Boolean(hoverImage && !failedImages.includes(hoverImage));

  function markFailed(source: string) {
    setFailedImages((current) =>
      current.includes(source) ? current : [...current, source],
    );
  }

  return (
    <span
      className="designer-identity absolute top-[24.7934%] left-[23.6364%] aspect-square w-[52.7273%]"
      data-has-hover={hasHover && loadedHover === hoverImage}
    >
      <Image
        className="designer-icon-base scale-[0.755556] object-contain transition-opacity duration-[160ms] ease-[ease] motion-reduce:transition-none"
        src={baseImage}
        fill
        sizes="(max-width: 480px) 46vw, (max-width: 900px) 24vw, (max-width: 1200px) 16vw, 12vw"
        alt=""
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        onError={() => markFailed(baseImage)}
      />
      {hasHover && hoverImage && (
        <Image
          className="designer-icon-hover scale-[0.755556] object-contain opacity-0 transition-opacity duration-[160ms] ease-[ease] motion-reduce:transition-none"
          src={hoverImage}
          fill
          sizes="(max-width: 480px) 46vw, (max-width: 900px) 24vw, (max-width: 1200px) 16vw, 12vw"
          alt=""
          fetchPriority="low"
          onLoad={() => setLoadedHover(hoverImage)}
          onError={() => markFailed(hoverImage)}
        />
      )}
    </span>
  );
}
