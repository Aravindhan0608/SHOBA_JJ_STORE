import Button from '../components/common/Button';

export default function AdminSectionPlaceholder({ title, description, icon: Icon }) {
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-[#EAE4D7] bg-[#FAF8F3] p-6 shadow-[0_2px_14px_rgba(24,22,19,0.04)] sm:p-10">
      <div className="flex items-start gap-4">
        {Icon && (
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E2D6B8] bg-white text-[#8C6A1D]">
            <Icon size={22} strokeWidth={1.7} />
          </span>
        )}
        <div>
          <p className="eyebrow !text-[#8C6A1D]">Coming Soon</p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold !text-[#181613]">{title}</h1>
          <p className="mt-2 text-sm text-[#5B564E]">{description}</p>
        </div>
      </div>

      <Button to="/admin" variant="outline" className="mt-7 min-h-[44px]">
        Back to Dashboard
      </Button>
    </div>
  );
}
