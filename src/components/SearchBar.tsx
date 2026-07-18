import { Search } from "lucide-react";

interface Props {
  value: string;
  onChange: (v: string) => void;
}

const SearchBar = ({ value, onChange }: Props) => (
  <div className="relative">
    <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
    <input
      type="text"
      placeholder="Search deal flow or intelligence..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-border bg-card py-3 pl-12 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
    />
  </div>
);

export default SearchBar;
