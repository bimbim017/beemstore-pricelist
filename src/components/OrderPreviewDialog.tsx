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
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-slate-200 pb-3.5">
          <div>
            <h1
              id="order-preview-title"
              className="font-['Montserrat'] text-lg font-extrabold tracking-wide text-slate-900"
            >
              Preview Format Pesan
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              Pesan ini otomatis terisi saat Anda klik tombol WhatsApp.
            </p>
          </div>

          <form method="dialog">
            <button
              type="submit"
              value="close"
              autoFocus
              aria-label="Tutup preview pesan"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>

        <pre className="max-h-[45dvh] overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800">
          {message}
        </pre>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-2.5">
          <span className="text-xs font-semibold text-slate-700">Total Estimasi</span>
          <span className="font-['Unbounded'] text-base font-black text-blue-700">
            {formatIDR(totals.grandTotal)}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <a
            href={buildWhatsAppUrl(message)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Kirim via WhatsApp
          </a>
          <button
            type="button"
            onClick={() => onCopy(message)}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            Salin Teks
          </button>
        </div>
      </div>
    </dialog>
  );
}
