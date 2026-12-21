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
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-[#EAE4D7] bg-white p-0 text-[#181613] shadow-[0_18px_40px_rgba(24,22,19,0.16)] backdrop:bg-black/45 backdrop:backdrop-blur-[2px]"
    >
      {isOpen && (
        <div className="space-y-5 p-6 sm:p-7">
          <div className="flex items-start gap-3.5">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                nextActive
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-amber-200 bg-amber-50 text-amber-700'
              }`}
            >
              <Power size={20} />
            </span>
            <div className="min-w-0">
              <h2 id="toggle-status-title" className="font-display text-xl font-semibold !text-[#181613] sm:text-2xl">
                {nextActive ? 'Activate' : 'Deactivate'} &ldquo;{productName}&rdquo;?
              </h2>
              <p className="mt-2 text-xs font-medium text-[#5B564E]">
                Status change: <span className="font-semibold text-[#181613]">{currentLabel}</span> →{' '}
                <span className={`font-semibold ${nextActive ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {targetLabel}
                </span>
              </p>
              <p id="toggle-status-description" className="mt-2 text-sm leading-relaxed text-[#5B564E]">
                {nextActive
                  ? 'Activating this product makes it visible on the public storefront catalog for customers to browse.'
                  : 'Deactivating this product hides it from the public storefront catalog while preserving its details, variants, and order history.'}
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 sm:text-sm"
            >
              <TriangleAlert size={16} className="mt-0.5 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              autoFocus
              disabled={toggling}
              onClick={() => !toggling && onCancel?.()}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#DDD5C4] bg-white px-5 py-2.5 text-sm font-semibold text-[#181613] transition-colors hover:border-[#C9A244] hover:text-[#8C6A1D] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={toggling}
              onClick={() => !toggling && onConfirm?.()}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                nextActive
                  ? 'bg-[#C9A244] text-[#141311] hover:bg-[#B89135]'
                  : 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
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
