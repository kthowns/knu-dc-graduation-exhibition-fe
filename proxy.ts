import { NextResponse, type NextRequest } from "next/server";
import { getMaintenanceSettings, isPageOpen } from "./lib/maintenance";

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/guestbooks-data") return NextResponse.next();
  if (request.nextUrl.pathname === "/welcome") return NextResponse.next();
  const settings = getMaintenanceSettings();
  const dataPage = request.nextUrl.pathname === "/designers-data" ? "/designers"
    : ["/projects-data", "/project-tags-data"].includes(request.nextUrl.pathname) ? "/projects" : null;
  if (dataPage) {
    if (!isPageOpen(dataPage, settings)) {
      return NextResponse.json({ message: "Page unavailable" }, { status: 503 });
    }
    return NextResponse.next();
  }
  const requestedPageIsOpen = isPageOpen(request.nextUrl.pathname, settings);
  if (requestedPageIsOpen || request.nextUrl.pathname === "/maintenance") {
    return NextResponse.next();
  }

  // 주소창은 요청한 경로를 유지하고, 화면만 준비 중 안내로 대체한다.
  const destination = request.nextUrl.clone();
  destination.pathname = "/maintenance";
  destination.search = "";
  const response = NextResponse.rewrite(destination);
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  // 실제 앱 경로에만 유지보수 프록시를 적용한다. 나머지는 Next.js가 404로 처리한다.
  matcher: [
    "/home",
    "/about",
    "/welcome",
    "/behind",
    "/designers",
    "/designers/:designerId",
    "/projects",
    "/projects/:projectId",
    "/maintenance",
    "/designers-data",
    "/projects-data",
    "/project-tags-data",
    "/guestbooks-data",
  ],
};
