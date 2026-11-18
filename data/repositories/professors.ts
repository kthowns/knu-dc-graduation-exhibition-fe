import "server-only";
import { fetchProfessorPage } from "@/data/datasources/professors";
import type { Professor } from "@/types/about";
import { resolveApiImageUrl } from "@/data/resolve-api-image-url";

function resolvePortrait(value: string | null | undefined) {
  try {
    return resolveApiImageUrl(value);
  } catch {
    return null;
  }
}

export async function getProfessors(): Promise<Professor[]> {
  const professors: Professor[] = [];
  let page = 0;
  while (true) {
    const result = await fetchProfessorPage(page);
    if (!Array.isArray(result.content) || typeof result.hasNext !== "boolean") {
      throw new Error("Invalid professors page response");
    }
    professors.push(...result.content.map((professor) => ({
      id: professor.id,
      name: professor.name,
      priority: professor.priority,
      profileImageUrl: resolvePortrait(professor.profileImageUrl),
      campus: professor.campus,
      labAddress: professor.labAddress,
      majors: [professor.primaryMajor, professor.secondaryMajor].filter(Boolean).join(", "),
      isExternal: professor.labAddress.trim() === "없음",
      contacts: professor.contacts.map((contact) => ({ ...contact })),
    })));
    if (!result.hasNext) break;
    if (result.content.length === 0) throw new Error("Empty professors page with hasNext=true");
    page += 1;
  }
  return professors.sort((first, second) => first.priority - second.priority);
}
