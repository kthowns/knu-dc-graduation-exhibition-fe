import { Suspense } from "react";
import { connection } from "next/server";
import Intro from "./components/intro";
import { getMaintenanceSettings, isPageOpen } from "../lib/maintenance";

async function ConfiguredIntro({ searchParams }: PageProps<"/">) {
  await connection();
  const query = await searchParams;
  const settings = getMaintenanceSettings();
  const cameFromBlockedPage = query.preparing === "1";
  const showMaintenanceMessage = settings.enabled && cameFromBlockedPage;
  const canNavigateToHome = isPageOpen("/home", settings) && !showMaintenanceMessage;
  const pages = [
    { href: "/home", label: "홈" },
    { href: "/about", label: "전시 소개" },
    { href: "/designers", label: "디자이너" },
  ];
  const openPages = pages.filter((page) => isPageOpen(page.href, settings));
  return (
    <Intro
      canNavigateToHome={canNavigateToHome}
      openPages={openPages}
    />
  );
}

export default function Page(props: PageProps<"/">) {
  return (
    <Suspense fallback={<main className="intro-shell" aria-label="불러오는 중" />}>
      <ConfiguredIntro {...props} />
    </Suspense>
  );
}
