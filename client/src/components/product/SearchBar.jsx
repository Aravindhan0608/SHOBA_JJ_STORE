import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange }) {
  return (
    <div className="relative w-full">
      <label htmlFor="shop-search" className="sr-only">Search products</label>
      <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-silver" />
      <input
        id="shop-search"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search almonds, dates, gift mixes..."
        className="min-h-[46px] w-full rounded-full border border-line bg-charcoal py-3 pl-11 pr-11 text-sm text-ivory placeholder:text-silver/75 transition-colors focus:border-gold focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-silver transition-colors hover:bg-charcoal-light hover:text-ivory">
          <X size={16} />
        </button>
      )}
    </div>
  );
}
