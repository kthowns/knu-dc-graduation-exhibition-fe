import { getProjectHashtags } from "@/data/repositories/projects";

export async function GET(request: Request) {
  const page = Number(new URL(request.url).searchParams.get("page") ?? 0);
  if (!Number.isSafeInteger(page) || page < 0) {
    return Response.json({ message: "Invalid hashtag page" }, { status: 400 });
  }
  try {
    return Response.json(await getProjectHashtags(page), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Failed to load project hashtags", error);
    return Response.json({ message: "Failed to load hashtags" }, { status: 502 });
  }
}
