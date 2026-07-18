import { categories } from "@/data/deals";

interface Props {
  active: string;
  onSelect: (c: string) => void;
}

const FilterChips = ({ active, onSelect }: Props) => (
  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
    {categories.map((c) => (
      <button
        key={c}
        onClick={() => onSelect(c)}
        className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
          active === c
            ? "gold-gradient text-primary-foreground"
            : "bg-secondary text-secondary-foreground hover:bg-surface-hover"
        }`}
      >
        {c}
      </button>
    ))}
  </div>
);

export default FilterChips;
