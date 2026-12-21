import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange }) {
  return (
    <div className="relative w-full">
      <label htmlFor="shop-search" className="sr-only">Search products</label>
      <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6B645A]" />
      <input
        id="shop-search"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search almonds, dates, gift mixes..."
        className="min-h-[46px] w-full rounded-full border border-[#DDD5C4] bg-white py-3 pl-11 pr-11 text-base text-[#181613] placeholder:text-[#8A8378] transition-colors focus:border-[#C9A244] focus:outline-none sm:text-sm [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#6B645A] transition-colors hover:bg-[#FAF8F3] hover:text-[#181613]">
          <X size={16} />
        </button>
      )}
    </div>
  );
}
