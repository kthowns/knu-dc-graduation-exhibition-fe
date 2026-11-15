import { connection } from "next/server";
import { getCommonImages } from "@/data/repositories/common-images";
import type { BehindGalleryData, CommonImageType } from "@/types/behind";
import BehindGallery from "./behind-gallery";

async function loadGallery(type: CommonImageType): Promise<BehindGalleryData> {
  try {
    return { status: "ready", images: await getCommonImages(type) };
  } catch (error) {
    console.error(`Failed to load Behind ${type}`, error);
    return { status: "error", images: [] };
  }
}

export default async function GalleryData() {
  await connection();
  const [exhibition, process] = await Promise.all([
    loadGallery("EXHIBITION_VIEW"), loadGallery("MAKING_PROCESS"),
  ]);
  return <BehindGallery exhibition={exhibition} process={process} />;
}
