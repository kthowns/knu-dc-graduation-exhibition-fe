import { getProjectPage } from "@/data/repositories/projects";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const page = Number(query.get("page") ?? 0);
  const type = query.get("type");
  const keyword = query.get("keyword")?.trim();
  const hashtagId = query.get("hashtagId");
  const sort = query.get("sort") ?? "title,asc";
  const validType = type === null || type === "VISUAL" || type === "INDUSTRIAL" || type === "DS";
  const validTag = hashtagId === null || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(hashtagId);
  if (!Number.isSafeInteger(page) || page < 0 || !validType || !validTag ||
      (keyword?.length ?? 0) > 255 || (sort !== "title,asc" && sort !== "title,desc")) {
    return Response.json({ message: "Invalid project query" }, { status: 400 });
  }
  try {
    const result = await getProjectPage({ page, size: 20, type: type ?? undefined, keyword, hashtagId: hashtagId ?? undefined, sort });
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Failed to load projects page", error);
    return Response.json({ message: "Failed to load projects" }, { status: 502 });
  }
}
