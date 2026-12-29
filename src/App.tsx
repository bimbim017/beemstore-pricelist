import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Eye, MessageCircle } from 'lucide-react';
import {
  BRAND_CONFIG,
  CATEGORY_META,
  DESAIN_ITEMS,
  MLBB_RANK_TIERS,
  buildOrderMessage,
  buildWhatsAppUrl,
  calculateOrderTotals,
  formatIDR,
  type CartItem,
  type CategoryId,
  type MlbbMode,
  type PriceItem,
  type SpeedOption,
} from './data/services';
import { AuroraFlowBg } from './components/AuroraFlowBg';
import { LiquidGlass } from './components/LiquidGlass';
import { LiquidGlassNavbar } from './components/LiquidGlassNavbar';
import { PriceListSection } from './components/PriceListSection';
import { OrderCalculator } from './components/OrderCalculator';
import { OrderPreviewDialog } from './components/OrderPreviewDialog';

const MOBILE_FILTERS: { id: CategoryId | 'all'; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'desain', label: 'Desain' },
  { id: 'infografis', label: 'Infografis' },
  { id: 'presentasi', label: 'PPT' },
  { id: 'landing-page', label: 'Web' },
  { id: 'undangan-digital', label: 'Undangan' },
  { id: 'mlbb', label: 'MLBB' },
];

export default function App() {
  const [activeFilter, setActiveFilter] = useState<CategoryId | 'all'>('all');

  // Calculator state synced with Price List selections
  const [activeCategory, setActiveCategory] = useState<CategoryId>('desain');
  const [desainItemId, setDesainItemId] = useState<string>(DESAIN_ITEMS[0].id);
  const [desainQty, setDesainQty] = useState<number>(1);
  const [infografisSlides, setInfografisSlides] = useState<number>(3);
  const [pptSlides, setPptSlides] = useState<number>(15);
  const [webBlocks, setWebBlocks] = useState<number>(4);
  const [webFullCustom, setWebFullCustom] = useState<boolean>(false);
  const [undanganPackageId, setUndanganPackageId] = useState<string>('undangan-premium');
  const [undanganAddMusic, setUndanganAddMusic] = useState<boolean>(false);
  const [undanganAddDomain, setUndanganAddDomain] = useState<boolean>(false);
  const [mlbbMode, setMlbbMode] = useState<MlbbMode>('rank');
  const [mlbbTierId, setMlbbTierId] = useState<string>(MLBB_RANK_TIERS[1].id);
  const [mlbbCount, setMlbbCount] = useState<number>(5);
  const [mlbbReqHero, setMlbbReqHero] = useState<boolean>(false);

  // Cart & order brief state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedPriceIds, setSelectedPriceIds] = useState<Set<string>>(new Set());
  const [speed, setSpeed] = useState<SpeedOption>('reguler');
  const [customerName, setCustomerName] = useState<string>('');
  const [deadline, setDeadline] = useState<string>('');
  const [mlbbUserId, setMlbbUserId] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const [previewState, setPreviewState] = useState<{
    open: boolean;
    items: CartItem[];
    message: string;
  }>({ open: false, items: [], message: '' });
  const [toastMessage, setToastMessage] = useState<string>('');
  const [isCalcVisible, setIsCalcVisible] = useState<boolean>(false);

  useEffect(() => {
    const calcEl = document.getElementById('kalkulator');
    if (!calcEl) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsCalcVisible(entry.isIntersecting),
      { threshold: 0.12 }
    );
    observer.observe(calcEl);
    return () => observer.disconnect();
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((current) => (current === msg ? '' : current));
    }, 2800);
  }, []);

  const handleCopyMessage = useCallback(
    async (text: string, customLabel?: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(customLabel ?? 'Format order tersalin.');
      } catch {
        showToast('Gagal menyalin otomatis, buka Preview Pesan.');
      }
    },
    [showToast]
  );

  const handleAddCartItem = useCallback(
    (newItem: CartItem) => {
      setCart((prev) => {
        const existingIndex = prev.findIndex((c) => c.key === newItem.key);
        if (existingIndex >= 0) {
          const updated = [...prev];
          const existing = updated[existingIndex];
          const nextQty = existing.qty + newItem.qty;
          updated[existingIndex] = {
            ...existing,
            qty: nextQty,
            subtotal: existing.unitPrice * nextQty,
            detail: `${nextQty} ${existing.unitLabel}`,
          };
          return updated;
        }
        return [...prev, newItem];
      });
      showToast(`"${newItem.title}" masuk daftar order.`);
    },
    [showToast]
  );

  const handleSelectPriceItem = useCallback(
    (item: PriceItem) => {
      setActiveCategory(item.category);
      if (item.category === 'desain') {
        setDesainItemId(item.id);
        setDesainQty(1);
      } else if (item.category === 'infografis' && item.calcPreset?.qty) {
        setInfografisSlides(item.calcPreset.qty);
      } else if (item.category === 'presentasi' && item.calcPreset?.qty) {
        setPptSlides(item.calcPreset.qty);
      } else if (item.category === 'landing-page') {
        setWebFullCustom(Boolean(item.calcPreset?.webFullCustom));
        if (item.calcPreset?.qty) setWebBlocks(item.calcPreset.qty);
      } else if (item.category === 'undangan-digital' && item.calcPreset) {
        if (item.calcPreset.undanganPackageId) {
          setUndanganPackageId(item.calcPreset.undanganPackageId);
        }
        setUndanganAddMusic(Boolean(item.calcPreset.undanganAddMusic));
        setUndanganAddDomain(Boolean(item.calcPreset.undanganAddDomain));
      } else if (item.category === 'mlbb' && item.calcPreset) {
        if (item.calcPreset.mlbbMode) setMlbbMode(item.calcPreset.mlbbMode);
        if (item.calcPreset.mlbbTierId) setMlbbTierId(item.calcPreset.mlbbTierId);
        if (item.calcPreset.qty) setMlbbCount(item.calcPreset.qty);
        if (item.calcPreset.mlbbHeroReq !== undefined) {
          setMlbbReqHero(item.calcPreset.mlbbHeroReq);
        }
      }

      const itemKey = `price-${item.id}`;
      const alreadySelected = selectedPriceIds.has(item.id);

      if (alreadySelected) {
        setSelectedPriceIds((prev) => {
          const next = new Set(prev);
          next.delete(item.id);
          return next;
        });
        setCart((prev) => prev.filter((c) => c.key !== itemKey));
      } else {
        const defaultQty = item.calcPreset?.qty ?? 1;
        const isFlatBundle =
          item.id === 'info-6-feed' ||
          item.id === 'web-full-custom' ||
          item.id === 'mlbb-grading' ||
          item.category === 'undangan-digital';
        const effectiveQty = isFlatBundle ? 1 : defaultQty;
        const unitLabel = item.unit?.replace(/[()/]/g, '').trim() || 'paket';

        const cartEntry: CartItem = {
          key: itemKey,
          category: item.category,
          categoryLabel: CATEGORY_META[item.category].shortLabel,
          title: item.name,
          detail: isFlatBundle
            ? item.unit ?? '1 paket'
            : `${effectiveQty} × ${formatIDR(item.price)} (${unitLabel})`,
          unitPrice: item.price,
          qty: effectiveQty,
          unitLabel,
          subtotal: item.price * effectiveQty,
        };

        setSelectedPriceIds((prev) => new Set(prev).add(item.id));
        setCart((prev) => [...prev, cartEntry]);
      }
    },
    [selectedPriceIds]
  );

  const handleUpdateCartQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.key !== key) return item;
          const nextQty = item.qty + delta;
          if (nextQty <= 0) return null;
          return {
            ...item,
            qty: nextQty,
            subtotal: item.unitPrice * nextQty,
            detail: `${nextQty} × ${formatIDR(item.unitPrice)} (${item.unitLabel})`,
          };
        })
        .filter((x): x is CartItem => x !== null)
    );
  }, []);

  const handleRemoveCartItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
    if (key.startsWith('price-')) {
      const priceId = key.replace('price-', '');
      setSelectedPriceIds((prev) => {
        const next = new Set(prev);
        next.delete(priceId);
        return next;
      });
    }
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
    setSelectedPriceIds(new Set());
  }, []);

  const cartTotals = useMemo(() => calculateOrderTotals(cart, speed), [cart, speed]);
  const cartMessage = useMemo(
    () =>
      buildOrderMessage({
        items: cart,
        speed,
        customerName,
        deadline,
        mlbbUserId,
        notes,
      }),
    [cart, speed, customerName, deadline, mlbbUserId, notes]
  );

  const quickContactMessage = `Halo admin ${BRAND_CONFIG.brandName}, saya mau order jasa.`;

  return (
    <div id="top" className="relative min-h-dvh overflow-x-clip">
      {/* Pure Midnight Cobalt & Ice-Blue Aurora Background */}
      <AuroraFlowBg
        background="#020618"
        color1="#4CC3FF"
        color2="#1649E8"
        speed={34}
        size={108}
        angle={-165}
        hover={95}
        reach={250}
      />

      {/* Minimal Floating Liquid Glass Navbar */}
      <LiquidGlassNavbar
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        cartCount={cart.length}
      />

      {/* Main Content */}
      <div className="relative z-10 mx-auto max-w-[960px] px-4 pb-28 pt-6 sm:px-6 sm:pt-10">
        {/* Editorial Hero faithful to the poster composition */}
        <section aria-label="Header Price List" className="mb-7 sm:mb-10">
          <div className="flex items-center justify-between gap-3">
            <h1 className="price-wordmark text-[2.7rem] uppercase sm:text-[5rem] md:text-[6.2rem]">
              PRICE
            </h1>

            <LiquidGlass
              radius={999}
              bezel={20}
              refraction={44}
              dispersion={0.04}
              blur={6}
              saturation={180}
              tint="radial-gradient(120% 130% at 50% 35%, rgba(35, 112, 255, 0.52) 0%, rgba(15, 58, 196, 0.44) 55%, rgba(9, 32, 120, 0.50) 100%)"
              interactive
              contentClassName="flex items-center justify-center px-6 py-1.5 sm:px-11 sm:py-3"
              style={{
                boxShadow: '0 0 28px rgba(35, 118, 255, 0.36)',
              }}
            >
              <span className="font-['Unbounded'] text-sm font-extrabold tracking-[0.14em] text-white sm:text-2xl">
                LIST
              </span>
            </LiquidGlass>
          </div>

          {/* Direct Order Line matching the poster arrow connector */}
          <div className="mt-4 flex items-center gap-3 text-xs sm:mt-5 sm:gap-4 sm:text-sm">
            <span className="shrink-0 font-medium text-slate-300">Order WhatsApp</span>

            <div
              className="h-[1px] flex-1 bg-gradient-to-r from-sky-300/60 to-sky-200/80"
              aria-hidden="true"
            >
              <div className="relative h-full w-full">
                <span className="absolute -right-0.5 -top-[3.5px] h-2 w-2 rotate-45 border-r border-t border-sky-200" />
              </div>
            </div>

            <a
              href={buildWhatsAppUrl(quickContactMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-3.5 py-1.5 font-semibold text-white transition hover:border-sky-300/60 hover:bg-white/12"
            >
              <MessageCircle className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span>{BRAND_CONFIG.whatsappDisplay}</span>
            </a>
          </div>

          <p className="mt-2.5 text-xs text-slate-400">
            Ketuk item mana saja untuk langsung hitung estimasi order.
          </p>

          {/* Clean Monochrome 1-Tap Filter Strip for Mobile/Tablet (< 1024px) */}
          <nav
            aria-label="Filter kategori layanan"
            className="no-scrollbar mt-4 flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden"
          >
            {MOBILE_FILTERS.map((f) => {
              const active = activeFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFilter(f.id)}
                  aria-pressed={active}
                  className={`min-h-[36px] shrink-0 rounded-full border px-3.5 text-xs font-semibold transition ${
                    active
                      ? 'border-white bg-white text-[#040a24]'
                      : 'border-white/12 bg-white/[0.05] text-slate-300 active:bg-white/12'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </nav>
        </section>

        {/* MAIN CONTENT: Price List straight into Calculator (no filler trust boxes) */}
        <main className="space-y-8 sm:space-y-10">
          <PriceListSection
            activeFilter={activeFilter}
            selectedItemIds={selectedPriceIds}
            onSelectPriceItem={handleSelectPriceItem}
          />

          <OrderCalculator
            calc={{
              activeCategory,
              setActiveCategory,
              desainItemId,
              setDesainItemId,
              desainQty,
              setDesainQty,
              infografisSlides,
              setInfografisSlides,
              pptSlides,
              setPptSlides,
              webBlocks,
              setWebBlocks,
              webFullCustom,
              setWebFullCustom,
              undanganPackageId,
              setUndanganPackageId,
              undanganAddMusic,
              setUndanganAddMusic,
              undanganAddDomain,
              setUndanganAddDomain,
              mlbbMode,
              setMlbbMode,
              mlbbTierId,
              setMlbbTierId,
              mlbbCount,
              setMlbbCount,
              mlbbReqHero,
              setMlbbReqHero,
            }}
            cart={cart}
            speed={speed}
            setSpeed={setSpeed}
            customerName={customerName}
            setCustomerName={setCustomerName}
            deadline={deadline}
            setDeadline={setDeadline}
            mlbbUserId={mlbbUserId}
            setMlbbUserId={setMlbbUserId}
            notes={notes}
            setNotes={setNotes}
            onAddCartItem={handleAddCartItem}
            onUpdateCartQty={handleUpdateCartQty}
            onRemoveCartItem={handleRemoveCartItem}
            onClearCart={handleClearCart}
            onOpenPreview={(items, message) =>
              setPreviewState({ open: true, items, message })
            }
            onCopyMessage={handleCopyMessage}
          />
        </main>

        {/* Minimal Footer */}
        <footer className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-slate-400">
          <p className="font-['Unbounded'] text-xs font-bold tracking-wide text-white">
            beem<span className="text-sky-300">Store</span>
          </p>
          <p className="mt-1.5">
            {BRAND_CONFIG.operatingHours} | WhatsApp {BRAND_CONFIG.whatsappDisplay}
          </p>
        </footer>
      </div>

      {/* Compact Single-Row Floating Summary Bar */}
      {cart.length > 0 && !isCalcVisible && (
        <aside
          aria-label="Ringkasan paket terpilih"
          className="fixed inset-x-0 bottom-3 z-40 mx-auto max-w-[920px] px-3.5 sm:px-4"
        >
          <LiquidGlass
            radius={20}
            bezel={16}
            refraction={32}
            dispersion={0}
            blur={10}
            saturation={165}
            tint="rgba(7, 15, 44, 0.84)"
            contentClassName="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-4"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white font-['Unbounded'] text-xs font-black text-[#040a24]">
                {cart.length}
              </span>
              <p className="truncate font-['Montserrat'] text-sm font-extrabold text-white tabular-nums sm:text-base">
                {formatIDR(cartTotals.grandTotal)}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setPreviewState({ open: true, items: cart, message: cartMessage })
                }
                aria-label="Preview pesan order"
                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-2.5 text-xs font-semibold text-slate-200 hover:bg-white/15 sm:px-3"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Preview</span>
              </button>
              <a
                href="#kalkulator"
                className="inline-flex min-h-[36px] items-center rounded-xl bg-white px-3.5 text-xs font-bold text-[#040a24] hover:bg-sky-100 sm:px-4"
              >
                Lanjut Order →
              </a>
            </div>
          </LiquidGlass>
        </aside>
      )}

      {/* Native <dialog> Order Preview Modal */}
      <OrderPreviewDialog
        open={previewState.open}
        onClose={() => setPreviewState((prev) => ({ ...prev, open: false }))}
        items={previewState.items}
        speed={speed}
        message={previewState.message}
        onCopy={handleCopyMessage}
      />

      {/* Minimal Toast Notification */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-3.5 top-16 z-50 flex justify-end sm:inset-x-auto sm:right-4"
      >
        {toastMessage && (
          <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-[#07123a]/95 px-3.5 py-2 text-xs font-medium text-white shadow-lg backdrop-blur-md">
            <Check className="h-3.5 w-3.5 shrink-0 text-sky-300" aria-hidden="true" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
}
