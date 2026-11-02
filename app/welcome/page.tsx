import type { Metadata } from "next";
import WelcomeExperience from "./_components/welcome-experience";
import WelcomeContent from "./_components/welcome-content";
import "./welcome.css";

export const metadata: Metadata = {
  title: "졸업전시회 초대장",
  description: "제19회 국립공주대학교 디자인컨버전스학과 졸업전시회에 여러분을 정중히 초대합니다. 2026년 11월 12일부터 18일까지, 천안캠퍼스 10공학관 1층 다목적홀.",
};

export default function WelcomePage() {
  return <WelcomeExperience><WelcomeContent /></WelcomeExperience>;
}
