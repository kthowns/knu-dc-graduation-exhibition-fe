"use server";

import { getApiBaseUrl } from "@/data/http/client";
import { getProfessors } from "@/data/repositories/professors";

function resolvePortrait(value: string | null | undefined, baseUrl: string) {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value, baseUrl);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

export async function loadBreakGameStages() {
  const professors = await getProfessors();
  const baseUrl = `${getApiBaseUrl()}/`;
  return professors.sort((a, b) => b.priority - a.priority).map(({ id, name, priority, profileImageUrl }) => ({
    id,
    name,
    priority,
    imageUrl: resolvePortrait(profileImageUrl, baseUrl),
  }));
}
