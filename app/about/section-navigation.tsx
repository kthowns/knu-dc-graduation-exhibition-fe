import Image from "next/image";

const sections = [
  { id: "introduction", label: "전시 소개" },
  { id: "schedule", label: "전시 일정" },
  { id: "directions", label: "오시는 길" },
  { id: "faculty", label: "지도교수" },
  { id: "committee", label: "졸업준비위원회" },
];

export default function SectionNavigation({ current }: { current: string }) {
  return (
    <nav className="about-section-navigation" aria-label="About 섹션 이동">
      <Image src={`/assets/about/section-${current}.svg`} width={12} height={124} alt="" aria-hidden="true" />
      {sections.map(({ id, label }, index) => (
        <a key={id} href={`#${id}`} aria-label={label} aria-current={id === current ? "location" : undefined} style={{ top: index * 28 - 6 }}>
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}
