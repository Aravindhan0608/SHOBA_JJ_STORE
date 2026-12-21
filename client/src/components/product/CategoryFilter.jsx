import categories from '../../data/categories';

const chip = (active) =>
  `inline-flex min-h-[44px] shrink-0 items-center rounded-full border px-4 py-2 text-xs font-medium transition-colors sm:min-h-[40px] sm:px-5 sm:text-sm ${
    active
      ? 'border-[#C9A244] bg-[#C9A244] font-semibold text-[#141311]'
      : 'border-[#DDD5C4] bg-white text-[#5B564E] hover:border-[#C9A244]/70 hover:text-[#181613]'
  }`;

export default function CategoryFilter({ active, onChange }) {
  return (
    <div className="-mx-5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0" role="group" aria-label="Filter by category">
      <div className="flex gap-2 sm:flex-wrap">
        <button type="button" aria-pressed={active === 'all'} onClick={() => onChange('all')} className={chip(active === 'all')}>All</button>
        {categories.map((c) => (
          <button key={c.slug} type="button" aria-pressed={active === c.slug} onClick={() => onChange(c.slug)} className={chip(active === c.slug)}>
            {c.name}
          </button>
        ))}
      </div>
    </div>
  );
}
