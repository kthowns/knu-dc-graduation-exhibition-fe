"use client";

import { useEffect, useReducer } from "react";
import { useRouter } from "next/navigation";

const resetEvent = "exhibition:reset-directory";

export function resetCurrentDirectory(path: string) {
  if (window.location.pathname !== path) return;
  window.dispatchEvent(new CustomEvent<string>(resetEvent, { detail: path }));
}

export function useDirectoryNavigationKey(path: string) {
  const { bfcacheId } = useRouter();
  const [revision, reset] = useReducer((value: number) => value + 1, 0);

  useEffect(() => {
    function handleReset(event: Event) {
      if ((event as CustomEvent<string>).detail === path) reset();
    }
    window.addEventListener(resetEvent, handleReset);
    return () => window.removeEventListener(resetEvent, handleReset);
  }, [path]);

  // Fresh route visits reset; history restores the previous route key and state.
  // Re-selecting the current menu item needs an explicit reset as the route stays the same.
  return `${bfcacheId}:${revision}`;
}
