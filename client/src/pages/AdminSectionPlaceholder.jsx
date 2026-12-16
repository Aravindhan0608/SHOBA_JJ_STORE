import Button from '../components/common/Button';

export default function AdminSectionPlaceholder({ title, description, icon: Icon }) {
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-charcoal p-6 shadow-card sm:p-10">
      <div className="flex items-start gap-4">
        {Icon && (
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gold/25 bg-obsidian text-gold">
            <Icon size={22} strokeWidth={1.7} />
          </span>
        )}
        <div>
          <p className="eyebrow">Coming Soon</p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold">{title}</h1>
          <p className="mt-2 text-sm text-silver">{description}</p>
        </div>
      </div>

      <Button to="/admin" variant="outline" className="mt-7 min-h-[44px]">
        Back to Dashboard
      </Button>
    </div>
  );
}
