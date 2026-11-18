"use server";

import { getProfessors } from "@/data/repositories/professors";

export async function loadBrickGameStages() {
  const professors = await getProfessors();
  return professors.sort((a, b) => b.priority - a.priority).map(({ id, name, priority, profileImageUrl }) => ({
    id,
    name,
    priority,
    imageUrl: profileImageUrl,
  }));
}
