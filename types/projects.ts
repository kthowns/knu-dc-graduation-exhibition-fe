export type ProjectType = "VISUAL" | "INDUSTRIAL" | "DS";

export type Project = {
  id: string;
  title: string;
  designerId: string;
  designerName: string;
  designerEnglishName: string;
  type: ProjectType;
  thumbnailUrl: string | null;
};

export type Hashtag = { id: string; name: string };
