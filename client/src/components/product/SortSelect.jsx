import { ChevronDown } from 'lucide-react';
import { SORT_OPTIONS } from '../../utils/productFilters';

export default function SortSelect({ value, onChange }) {
  return (
    <div className="relative w-full sm:w-56">
      <label htmlFor="shop-sort" className="sr-only">Sort products</label>
      <select
        id="shop-sort"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[46px] w-full appearance-none rounded-full border border-[#DDD5C4] bg-white py-3 pl-5 pr-11 text-base text-[#181613] transition-colors focus:border-[#C9A244] focus:outline-none sm:text-sm"
      >
        {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value} className="bg-white text-[#181613]">{o.label}</option>)}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#6B645A]" />
    </div>
  );
}
