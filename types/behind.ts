export type CommonImageType = "EXHIBITION_VIEW" | "MAKING_PROCESS";

export type BehindImage = {
  id: string;
  name: string;
  url: string;
  type: CommonImageType;
  priority: number;
};

export type BehindGalleryData = {
  status: "loading" | "ready" | "error";
  images: BehindImage[];
};
