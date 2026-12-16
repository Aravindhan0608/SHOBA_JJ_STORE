import { useEffect, useRef } from 'react';
import { Loader2, Trash2, TriangleAlert } from 'lucide-react';

export default function DeleteProductDialog({
  product,
  deleting = false,
  error = '',
  onCancel,
  onConfirm,
}) {
  const dialogRef = useRef(null);
  const isOpen = Boolean(product);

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
    if (deleting) {
      e.preventDefault();
      return;
    }
    onCancel?.();
  };

  const productName = product?.name || 'this product';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-product-title"
      aria-describedby="delete-product-warning"
      onCancel={handleCancel}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-line bg-charcoal p-0 text-ivory shadow-lift backdrop:bg-black/80 backdrop:backdrop-blur-[2px]"
    >
      {isOpen && (
        <div className="space-y-5 p-6 sm:p-7">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-500/40 bg-red-950/60 text-red-300">
              <Trash2 size={20} />
            </span>
            <div className="min-w-0">
              <h2 id="delete-product-title" className="font-display text-xl font-semibold text-ivory sm:text-2xl">
                Delete &ldquo;{productName}&rdquo;?
              </h2>
              <p id="delete-product-warning" className="mt-2 text-sm leading-relaxed text-silver">
                This permanently removes the product and all of its variants from the database and cannot be undone.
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
              disabled={deleting}
              onClick={() => !deleting && onCancel?.()}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-line bg-obsidian px-5 py-2.5 text-sm font-semibold text-ivory transition-colors hover:border-gold/60 hover:text-gold-light disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => !deleting && onConfirm?.()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-red-500/50 bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deleting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 size={15} />
                  <span>Delete Product</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
