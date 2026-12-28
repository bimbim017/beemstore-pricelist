import { useEffect, useRef } from 'react';
import { Copy, MessageCircle, X } from 'lucide-react';
import {
  buildWhatsAppUrl,
  calculateOrderTotals,
  formatIDR,
  type CartItem,
  type SpeedOption,
} from '../data/services';

interface OrderPreviewDialogProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  speed: SpeedOption;
  message: string;
  onCopy: (text: string, label?: string) => void;
}

/**
 * Native <dialog> modal built per Modern Web Guidance:
 * - Uses showModal() for top-layer rendering, inert page, focus containment, and Esc dismissal
 * - Progressive enhancement closedby="any" + bounding-box pointerdown/pointerup fallback
 * - Resets dialog.returnValue on close
 */
export function OrderPreviewDialog({
  open,
  onClose,
  items,
  speed,
  message,
  onCopy,
}: OrderPreviewDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Light-dismiss fallback when <dialog closedby="any"> is unsupported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close('backdrop');
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    onClose();
  };

  const totals = calculateOrderTotals(items, speed);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="order-preview-title"
      onClose={handleClose}
      className="order-dialog"
    >
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-sky-300/20 pb-3.5">
          <div>
            <h1
              id="order-preview-title"
              className="font-['Montserrat'] text-lg font-extrabold tracking-wide text-sky-200"
            >
              Preview Format Pesan Order
            </h1>
            <p className="mt-0.5 text-xs text-slate-300/80">
              Pesan ini otomatis terisi saat Anda klik tombol WhatsApp.
            </p>
          </div>

          <form method="dialog">
            <button
              type="submit"
              value="close"
              autoFocus
              aria-label="Tutup preview pesan"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-300/25 bg-white/5 text-slate-200 transition hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>

        <pre className="max-h-[45dvh] overflow-y-auto whitespace-pre-wrap rounded-xl border border-sky-300/20 bg-[#040822] p-4 font-mono text-xs leading-relaxed text-sky-100">
          {message}
        </pre>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-sky-300/20 bg-sky-400/10 px-4 py-2.5">
          <span className="text-xs font-semibold text-sky-100">Total Estimasi</span>
          <span className="font-['Unbounded'] text-base font-black text-sky-300">
            {formatIDR(totals.grandTotal)}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <a
            href={buildWhatsAppUrl(message)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-3 text-xs font-extrabold text-slate-950 transition hover:brightness-110"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Kirim via WhatsApp
          </a>
          <button
            type="button"
            onClick={() => onCopy(message)}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-sky-300/30 bg-white/8 px-3 text-xs font-bold text-sky-100 transition hover:bg-white/15"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            Salin Teks
          </button>
        </div>
      </div>
    </dialog>
  );
}
