import { getDesignerPage } from "@/data/repositories/designers";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const page = Number(query.get("page") ?? 0);
  const majorType = query.get("majorType");
  const sort = query.get("sort") ?? "name,asc";
  const keyword = query.get("keyword")?.trim();
  if (
    !Number.isSafeInteger(page) ||
    page < 0 ||
    (majorType !== null &&
      majorType !== "VISUAL" &&
      majorType !== "INDUSTRIAL") ||
    (sort !== "name,asc" && sort !== "name,desc")
  ) {
    return Response.json(
      { message: "Invalid designer query" },
      { status: 400 },
    );
  }
  try {
    const result = await getDesignerPage({
      page,
      size: 20,
      majorType: majorType ?? undefined,
      keyword,
      sort,
    });
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Failed to load designers page", error);
    return Response.json(
      { message: "Failed to load designers" },
      { status: 502 },
    );
  }
}
