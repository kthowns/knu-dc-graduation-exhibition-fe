import type { Major } from "./designers";

const majors = [
  { value: "ALL", label: "전체" },
  { value: "VISUAL", label: "시각" },
  { value: "INDUSTRIAL", label: "제품" },
] as const;

interface DirectoryControlsProps {
  major: Major | "ALL";
  order: "asc" | "desc";
  count: number;
  onMajorChange: (major: Major | "ALL") => void;
  onOrderChange: (order: "asc" | "desc") => void;
}

export default function DirectoryControls({ major, order, count, onMajorChange, onOrderChange }: DirectoryControlsProps) {
  const ascending = order === "asc";

  return (
    <div className="designers-controls">
      <fieldset className="designers-major-group">
        <legend className="sr-only">전공 필터</legend>
        {majors.map((option) => (
          <label className="designers-major-option" key={option.value}>
            <input type="radio" name="designer-major" value={option.value} checked={major === option.value} onChange={() => onMajorChange(option.value)} />
            <span>{option.label}</span>
          </label>
        ))}
      </fieldset>
      <span className="designers-result-count" aria-hidden="true">{count}<span> designers</span></span>
      <button
        className="designers-sort"
        type="button"
        onClick={() => onOrderChange(ascending ? "desc" : "asc")}
        aria-label={`이름 ${ascending ? "오름차순" : "내림차순"}, 클릭하여 ${ascending ? "내림차순" : "오름차순"}으로 변경`}
        title={`이름 ${ascending ? "오름차순" : "내림차순"}`}
      >
        <span className="designers-sort-arrow" aria-hidden="true">{ascending ? "↑" : "↓"}</span>
        <span>이름순</span>
      </button>
    </div>
  );
}
