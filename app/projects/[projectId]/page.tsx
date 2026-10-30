import type { Metadata } from "next";
import { Suspense } from "react";
import PreparationPage from "@/components/layout/preparation-page";

type Props = { params: Promise<{ projectId: string }> };

export const metadata: Metadata = { title: "Project" };

export default function ProjectPage({ params }: Props) {
  return (
    <Suspense fallback={<PreparationPage />}>
      <ProjectPreparation params={params} />
    </Suspense>
  );
}

async function ProjectPreparation({ params }: Props) {
  await params;
  return <PreparationPage />;
}
