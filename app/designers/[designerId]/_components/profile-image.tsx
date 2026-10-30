"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

type Props = Omit<ImageProps, "src" | "onError"> & {
  src: string;
  fallback?: string;
};

export default function ProfileImage({
  src,
  fallback = "/images/shared/image-placeholder.png",
  alt,
  ...props
}: Props) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  return (
    <Image
      {...props}
      src={failedSource === src ? fallback : src}
      alt={alt}
      onError={() => setFailedSource(src)}
    />
  );
}
