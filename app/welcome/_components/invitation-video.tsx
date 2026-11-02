"use client";

import { useEffect, useRef } from "react";

export default function InvitationVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    function pauseWhenHidden() {
      if (document.visibilityState === "hidden") video?.pause();
    }

    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      video?.pause();
      document.removeEventListener("visibilitychange", pauseWhenHidden);
    };
  }, []);

  return <video ref={videoRef} src="/videos/identity-video.mp4" autoPlay playsInline loop controls preload="metadata" aria-label="졸업전시회 아이덴티티 영상" className="absolute inset-0 size-full object-contain [@media(max-width:600px)]:static [@media(max-width:600px)]:h-auto" />;
}
