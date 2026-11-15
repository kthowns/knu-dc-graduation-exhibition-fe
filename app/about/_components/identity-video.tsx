"use client";

import { useEffect, useRef } from "react";

const videoUrl = "https://www.youtube.com/embed/fCtwNmhH1P4?autoplay=1&playsinline=1&loop=1&playlist=fCtwNmhH1P4";

export default function IdentityVideo() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Activity retains hidden route DOM, so the player must follow effect lifetime.
    const player = document.createElement("iframe");
    player.title = "졸업전시회 아이덴티티 영상";
    player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    player.allowFullscreen = true;
    player.className = "aspect-video w-full border-0";

    function showPlayer(autoplay: boolean) {
      if (document.visibilityState === "hidden") return;
      player.src = autoplay ? videoUrl : videoUrl.replace("autoplay=1", "autoplay=0");
      container!.appendChild(player);
    }

    function onVisibilityChange() {
      if (document.visibilityState === "hidden") {
        player.remove();
      } else {
        showPlayer(false);
      }
    }

    showPlayer(true);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      player.remove();
    };
  }, []);

  return <div ref={containerRef} className="aspect-video w-full" />;
}
