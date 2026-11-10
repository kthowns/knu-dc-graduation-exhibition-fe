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

export type ProjectFile = {
  id: string;
  fileType: "IMAGE" | "VIDEO";
  priority: number;
  url: string;
  embedUrl: string | null;
};

export type ProjectDetail = {
  id: string;
  title: string;
  type: ProjectType;
  content: string;
  url: string | null;
  designer: { id: string; name: string; englishName: string; image: string | null };
  hashtags: Hashtag[];
  files: ProjectFile[];
  boothImageUrl: string | null;
};
