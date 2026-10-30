import type { Designer, Major } from "@/types/designers";

// Preview data only. Names and majors are fictional until the roster is supplied.
export const designers: Designer[] = [
  { id: "sample-1", name: "김공주", englishName: "Kimkongju", major: "VISUAL" },
  {
    id: "sample-2",
    name: "강하늘",
    englishName: "Kang Haneul",
    major: "INDUSTRIAL",
  },
  { id: "sample-3", name: "박다온", englishName: "Park Daon", major: "VISUAL" },
  {
    id: "sample-4",
    name: "서지우",
    englishName: "Seo Jiwoo",
    major: "INDUSTRIAL",
  },
  { id: "sample-5", name: "오하람", englishName: "Oh Haram", major: "VISUAL" },
  {
    id: "sample-6",
    name: "윤이든",
    englishName: "Yoon Eden",
    major: "INDUSTRIAL",
  },
  {
    id: "sample-7",
    name: "이한결",
    englishName: "Lee Hangyeol",
    major: "VISUAL",
  },
  {
    id: "sample-8",
    name: "정가온",
    englishName: "Jung Gaon",
    major: "INDUSTRIAL",
  },
  {
    id: "sample-9",
    name: "최여름",
    englishName: "Choi Yeoreum",
    major: "VISUAL",
  },
].map((designer) => ({
  ...designer,
  major: designer.major as Major,
  image: "/images/designers/identity-placeholder.png",
}));
