export type Major = "VISUAL" | "INDUSTRIAL";

export interface Designer {
  id: string;
  name: string;
  englishName: string;
  major: Major;
  image: string;
  hoverImage?: string;
}
