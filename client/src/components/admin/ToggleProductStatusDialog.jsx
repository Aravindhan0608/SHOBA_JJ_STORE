import { useEffect, useRef } from 'react';
import { Loader2, Power, TriangleAlert } from 'lucide-react';

export default function ToggleProductStatusDialog({
  product,
  toggling = false,
  error = '',
  onCancel,
  onConfirm,
}) {
  const dialogRef = useRef(null);
  const isOpen = Boolean(product);
  const isCurrentlyActive = Boolean(product?.isActive);
  const nextActive = !isCurrentlyActive;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    } else if (dialog.open && typeof dialog.close === 'function') {
      dialog.close();
    }
  }, [isOpen]);

  const handleCancel = (e) => {
    if (toggling) {
      e.preventDefault();
      return;
    }
    onCancel?.();
  };

  const productName = product?.name || 'this product';
  const currentLabel = isCurrentlyActive ? 'Active' : 'Inactive';
  const targetLabel = nextActive ? 'Active' : 'Inactive';
  const actionLabel = nextActive ? 'Activate Product' : 'Deactivate Product';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="toggle-status-title"
      aria-describedby="toggle-status-description"
      onCancel={handleCancel}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-line bg-charcoal p-0 text-ivory shadow-lift backdrop:bg-black/80 backdrop:backdrop-blur-[2px]"
    >
      {isOpen && (
        <div className="space-y-5 p-6 sm:p-7">
          <div className="flex items-start gap-3.5">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                nextActive
                  ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-300'
                  : 'border-amber-500/40 bg-amber-950/50 text-amber-300'
              }`}
            >
              <Power size={20} />
            </span>
            <div className="min-w-0">
              <h2 id="toggle-status-title" className="font-display text-xl font-semibold text-ivory sm:text-2xl">
                {nextActive ? 'Activate' : 'Deactivate'} &ldquo;{productName}&rdquo;?
              </h2>
              <p className="mt-2 text-xs font-medium text-silver">
                Status change: <span className="text-ivory">{currentLabel}</span> →{' '}
                <span className={nextActive ? 'text-emerald-300' : 'text-amber-300'}>
                  {targetLabel}
                </span>
              </p>
              <p id="toggle-status-description" className="mt-2 text-sm leading-relaxed text-silver">
                {nextActive
                  ? 'Activating this product makes it visible on the public storefront catalog for customers to browse.'
                  : 'Deactivating this product hides it from the public storefront catalog while preserving its details, variants, and order history.'}
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex gap-2.5 rounded-xl border border-red-500/40 bg-red-950/60 px-4 py-3 text-xs text-red-200 sm:text-sm"
            >
              <TriangleAlert size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              autoFocus
              disabled={toggling}
              onClick={() => !toggling && onCancel?.()}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-line bg-obsidian px-5 py-2.5 text-sm font-semibold text-ivory transition-colors hover:border-gold/60 hover:text-gold-light disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={toggling}
              onClick={() => !toggling && onConfirm?.()}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                nextActive
                  ? 'bg-gold text-obsidian hover:bg-gold-light'
                  : 'border border-amber-500/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
              }`}
            >
              {toggling ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <Power size={15} />
                  <span>{actionLabel}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
