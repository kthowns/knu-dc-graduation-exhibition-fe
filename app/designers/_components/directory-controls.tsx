import type { Major } from "@/types/designers";

const majors = [
  { value: "ALL", label: "All" },
  { value: "VISUAL", label: "Visual" },
  { value: "INDUSTRIAL", label: "Product" },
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
    <div className="designers-controls mb-7 flex flex-wrap items-center gap-3">
      <fieldset className="designers-major-group m-0 flex min-w-0 shrink-0 gap-0.5 rounded-xl border border-[#1113180a] bg-[#e8eaed] p-1">
        <legend className="sr-only">전공 필터</legend>
        {majors.map((option) => (
          <label className="designers-major-option group/major relative cursor-pointer before:pointer-events-none before:absolute before:top-1/2 before:-left-px before:h-[14px] before:w-px before:-translate-y-1/2 before:bg-black/15 before:content-[''] first-of-type:before:hidden" key={option.value}>
            <input className="peer absolute size-px opacity-0" type="radio" name="designer-major" autoComplete="off" value={option.value} checked={major === option.value} onChange={() => onMajorChange(option.value)} />
            <span className="grid min-h-8 min-w-[46px] place-items-center rounded-lg px-3 py-1 text-sm leading-6 font-medium text-[#62666d] transition-[background,color,box-shadow] duration-150 ease-[ease] group-hover/major:bg-[#ffffff70] group-hover/major:text-[#111318] peer-checked:bg-white peer-checked:font-semibold peer-checked:text-[#d9362c] peer-checked:shadow-[0_1px_3px_#11131814] peer-focus-visible:outline-2 peer-focus-visible:outline-[var(--label-off)] peer-focus-visible:outline-offset-2 motion-reduce:transition-none">{option.label}</span>
          </label>
        ))}
      </fieldset>
      <span className="designers-result-count text-xs leading-normal text-[#62666d] tabular-nums [font-family:var(--font-jetbrains-mono),monospace] [@media(max-width:700px)]:hidden" aria-hidden="true">{count}<span className="text-[#858a91]"> designers</span></span>
      <button
        className="designers-sort ml-auto inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-[7px] rounded-[10px] border border-[#d9dde3] bg-[#ffffff80] px-3 py-[7px] text-[13px] leading-6 font-medium text-[#353940] transition-[border-color,background] duration-150 ease-[ease] hover:border-[#b9bec6] hover:bg-white active:bg-[#e8eaed] focus-visible:outline-2 focus-visible:outline-[var(--label-off)] focus-visible:outline-offset-4 motion-reduce:transition-none"
        type="button"
        onClick={() => onOrderChange(ascending ? "desc" : "asc")}
        aria-label={`이름 ${ascending ? "오름차순" : "내림차순"}, 클릭하여 ${ascending ? "내림차순" : "오름차순"}으로 변경`}
        title={`이름 ${ascending ? "오름차순" : "내림차순"}`}
      >
        <span className="designers-sort-arrow w-3 text-[17px] text-[var(--label-off)] [font-family:var(--font-jetbrains-mono),monospace]" aria-hidden="true">{ascending ? "↑" : "↓"}</span>
        <span>이름순</span>
      </button>
    </div>
  );
}
