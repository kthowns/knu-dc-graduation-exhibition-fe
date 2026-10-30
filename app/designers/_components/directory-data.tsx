import { connection } from "next/server";
import { getDesignerPage } from "@/data/repositories/designers";
import DesignerDirectory from "./designer-directory";
import type { Designer } from "@/types/designers";
import type { PageResponse } from "@/types/api";

export default async function DirectoryData() {
  await connection();
  let initialPage: PageResponse<Designer>;
  try {
    initialPage = await getDesignerPage({ size: 20 });
  } catch (error) {
    console.error("Failed to load designers", error);
    return <DesignerDirectory status="error" />;
  }
  return <DesignerDirectory initialPage={initialPage} />;
}
