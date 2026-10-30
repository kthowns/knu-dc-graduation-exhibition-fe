"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PageResponse } from "@/types/api";
import type { Designer } from "@/types/designers";

export function useDesignerPages(query: string, initialPage?: PageResponse<Designer>, enabled = true) {
  const [data, setData] = useState(initialPage);
  const [loading, setLoading] = useState(!initialPage);
  const [error, setError] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  const loadPage = useCallback(async (page: number) => {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setLoading(true);
    setError(false);
    try {
      const response = await fetch(`/designers-data?${query}&page=${page}`, {
        signal: controller.signal,
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Failed to load designers");
      const result: PageResponse<Designer> = await response.json();
      if (controller.signal.aborted) return;
      setData((previous) => {
        if (page === 0 || !previous) return result;
        const existing = new Set(previous.content.map((designer) => designer.id));
        return { ...result, content: [...previous.content, ...result.content.filter((designer) => !existing.has(designer.id))] };
      });
    } catch {
      if (!controller.signal.aborted) setError(true);
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        if (!controller.signal.aborted) setLoading(false);
      }
    }
  }, [query]);

  useEffect(() => {
    let active = true;
    if (enabled && !initialPage) {
      void Promise.resolve().then(() => {
        if (active) void loadPage(0);
      });
    }
    return () => {
      active = false;
      pending.current?.abort();
      pending.current = null;
    };
  }, [initialPage, loadPage, enabled]);

  useEffect(() => {
    const target = sentinel.current;
    if (!target || !data?.hasNext || loading || error) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void loadPage(data.page + 1);
    }, { rootMargin: "300px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, [data, loading, error, loadPage]);

  return { data, loading, error, sentinel, retry: () => loadPage(data ? data.page + 1 : 0) };
}
