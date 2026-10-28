import { NextResponse, type NextRequest } from "next/server";
import { getMaintenanceSettings, isPageOpen } from "./lib/maintenance";

export function proxy(request: NextRequest) {
  const settings = getMaintenanceSettings();
  const requestedPageIsOpen = isPageOpen(request.nextUrl.pathname, settings);
  if (requestedPageIsOpen) {
    return NextResponse.next();
  }

  // 막힌 페이지에서 왔음을 알려 스플래시가 홈으로 자동 이동하지 않게 한다.
  const destination = request.nextUrl.clone();
  destination.pathname = "/";
  destination.search = "";
  destination.searchParams.set("preparing", "1");
  return NextResponse.redirect(destination);
}

export const config = {
  // 정적 리소스와 헬스 체크는 페이지 공개 여부와 관계없이 제공한다.
  matcher: ["/((?!_next/|images/|fonts/|favicon.ico$|api/health$).*)"],
};
