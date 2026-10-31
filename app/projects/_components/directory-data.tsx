import { connection } from "next/server";
import { getProjectPage, getProjectHashtags } from "@/data/repositories/projects";
import ProjectDirectory from "./project-directory";

export default async function DirectoryData() {
  await connection();
  const [projects, tags] = await Promise.allSettled([getProjectPage(), getProjectHashtags()]);
  if (projects.status === "rejected") console.error("Failed to load projects", projects.reason);
  if (tags.status === "rejected") console.error("Failed to load hashtags", tags.reason);
  return <ProjectDirectory initialPage={projects.status === "fulfilled" ? projects.value : undefined}
    status={projects.status === "fulfilled" ? "ready" : "error"}
    initialTags={tags.status === "fulfilled" ? tags.value : undefined} tagsError={tags.status === "rejected"} />;
}
