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
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-[#EAE4D7] bg-white p-0 text-[#181613] shadow-[0_18px_40px_rgba(24,22,19,0.16)] backdrop:bg-black/45 backdrop:backdrop-blur-[2px]"
    >
      {isOpen && (
        <div className="space-y-5 p-6 sm:p-7">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600">
              <Trash2 size={20} />
            </span>
            <div className="min-w-0">
              <h2 id="delete-product-title" className="font-display text-xl font-semibold !text-[#181613] sm:text-2xl">
                Delete &ldquo;{productName}&rdquo;?
              </h2>
              <p id="delete-product-warning" className="mt-2 text-sm leading-relaxed text-[#5B564E]">
                This permanently removes the product and all of its variants from the database and cannot be undone.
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
              disabled={deleting}
              onClick={() => !deleting && onCancel?.()}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#DDD5C4] bg-white px-5 py-2.5 text-sm font-semibold text-[#181613] transition-colors hover:border-[#C9A244] hover:text-[#8C6A1D] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => !deleting && onConfirm?.()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-red-600 bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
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
