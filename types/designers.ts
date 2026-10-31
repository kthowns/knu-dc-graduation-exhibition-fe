export type Major = "VISUAL" | "INDUSTRIAL";

export interface Designer {
  id: string;
  name: string;
  englishName: string;
  major: Major;
  image: string;
  hoverImage?: string;
}

export type BoothPhoto = { projectId: string; title: string; url: string };

export type DesignerProfile = Designer & {
  description: string;
  contacts: {
    id: string;
    type: "EMAIL" | "PHONE" | "INSTAGRAM" | "ETC";
    label: string;
    href?: string;
  }[];
  projects: { id: string; title: string; thumbnail?: string }[];
  boothPhotos: BoothPhoto[];
};
