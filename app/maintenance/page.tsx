import type { Metadata } from "next";
import PreparationPage from "@/components/layout/preparation-page";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function MaintenancePage() {
  return <PreparationPage />;
}
