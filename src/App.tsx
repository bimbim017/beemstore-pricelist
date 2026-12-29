import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  Calculator,
  CheckCircle2,
  Clock,
  Eye,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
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

  // Calculator state (shared so clicking Price List items syncs smoothly)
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

  // Order cart & brief state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedPriceIds, setSelectedPriceIds] = useState<Set<string>>(new Set());
  const [speed, setSpeed] = useState<SpeedOption>('reguler');
  const [customerName, setCustomerName] = useState<string>('');
  const [deadline, setDeadline] = useState<string>('');
  const [mlbbUserId, setMlbbUserId] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  // Modal & toast feedback state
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
    }, 3000);
  }, []);

  const handleCopyMessage = useCallback(
    async (text: string, customLabel?: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(customLabel ?? 'Format order berhasil disalin ke clipboard!');
      } catch {
        showToast('Gagal menyalin otomatis, silakan salin dari Preview Pesan.');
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
      showToast(`"${newItem.title}" ditambahkan ke daftar order.`);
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
        showToast(`"${item.name}" dihapus dari pilihan.`);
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
        showToast(`"${item.name}" masuk estimasi order!`);
      }
    },
    [selectedPriceIds, showToast]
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
    showToast('Daftar pilihan order dikosongkan.');
  }, [showToast]);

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

  const quickContactMessage = `Halo admin ${BRAND_CONFIG.brandName}! Saya ingin tanya-tanya & order jasa joki.`;

  return (
    <div id="top" className="relative min-h-dvh overflow-x-clip">
      {/* Adaptive AuroraFlow Background (WebGL2 on desktop, zero-jank CSS on mobile) */}
      <AuroraFlowBg
        background="#04071d"
        color1="#2FD3F2"
        color2="#6C5CE7"
        speed={40}
        size={105}
        angle={-165}
        hover={105}
        reach={250}
      />

      {/* Floating Liquid Glass Pill Navbar */}
      <LiquidGlassNavbar
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        cartCount={cart.length}
      />

      {/* Main Centered Container */}
      <div className="relative z-10 mx-auto max-w-[1040px] px-3.5 pb-28 pt-5 sm:px-6 sm:pt-9">
        {/* HERO HEADER: Compact & sharp on mobile, bold showcase on desktop */}
        <section aria-label="Header Price List" className="mb-6 sm:mb-10">
          <div className="flex items-center justify-between gap-3">
            <h1 className="price-wordmark text-[2.65rem] uppercase sm:text-[5rem] md:text-[6.2rem]">
              PRICE
            </h1>

            <LiquidGlass
              radius={999}
              bezel={20}
              refraction={48}
              dispersion={0.05}
              blur={6}
              saturation={190}
              tint="radial-gradient(120% 130% at 50% 35%, rgba(43, 128, 255, 0.55) 0%, rgba(16, 69, 216, 0.45) 55%, rgba(9, 36, 136, 0.52) 100%)"
              interactive
              contentClassName="flex items-center justify-center px-5 py-1.5 sm:px-11 sm:py-3"
              style={{
                boxShadow: '0 0 32px rgba(47, 155, 255, 0.45)',
              }}
            >
              <span className="font-['Unbounded'] text-sm font-extrabold tracking-[0.14em] text-white sm:text-2xl">
                LIST
              </span>
            </LiquidGlass>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-sky-100/80 sm:hidden">
            {BRAND_CONFIG.brandName} | {BRAND_CONFIG.tagline}
          </p>

          {/* Action Row: Clean 2-col grid on mobile, sleek arrow connector on desktop */}
          <div className="mt-3.5 sm:mt-5 sm:flex sm:items-center sm:gap-4">
            <span className="hidden text-sm font-medium tracking-wide text-sky-100/95 sm:inline sm:text-base">
              Order jasa sekarang
            </span>

            <div
              className="hidden h-[1.5px] flex-1 bg-gradient-to-r from-cyan-300/75 via-sky-300/80 to-sky-200 sm:block"
              aria-hidden="true"
            >
              <div className="relative h-full w-full">
                <span className="absolute -right-1 -top-[4.5px] h-2.5 w-2.5 rotate-45 border-r-[1.5px] border-t-[1.5px] border-sky-200" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
              <a
                href={buildWhatsAppUrl(quickContactMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-emerald-300/45 bg-emerald-500/20 px-4 py-2 text-xs font-bold text-emerald-100 transition hover:bg-emerald-500/32 sm:rounded-full sm:text-sm"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>

              <a
                href="#kalkulator"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-sky-200/55 bg-blue-600/45 px-4 py-2 text-xs font-bold text-white shadow-[0_0_20px_rgba(47,160,255,0.38)] transition hover:bg-blue-500/55 sm:rounded-full sm:text-sm"
              >
                <Calculator className="h-3.5 w-3.5 shrink-0 text-cyan-200" aria-hidden="true" />
                <span>Kalkulator</span>
                <ArrowDown className="h-3.5 w-3.5 shrink-0 text-cyan-200" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Fast 1-Tap Horizontal Category Pills on Mobile/Tablet (< 1024px) */}
          <nav
            aria-label="Filter cepat kategori layanan"
            className="no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto pb-1 lg:hidden"
          >
            {MOBILE_FILTERS.map((f) => {
              const active = activeFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFilter(f.id)}
                  aria-pressed={active}
                  className={`min-h-[38px] shrink-0 rounded-full border px-3.5 text-xs font-bold transition ${
                    active
                      ? 'border-sky-300 bg-sky-400/25 text-white shadow-[0_0_14px_rgba(56,189,248,0.35)]'
                      : 'border-white/15 bg-white/6 text-sky-100/80 active:bg-white/12'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </nav>
        </section>

        {/* MAIN CONTENT */}
        <main className="space-y-8 sm:space-y-12">
          {/* Clean 6-Card Liquid Glass Price List Grid (No heavy photo cards) */}
          <PriceListSection
            activeFilter={activeFilter}
            selectedItemIds={selectedPriceIds}
            onSelectPriceItem={handleSelectPriceItem}
          />

          {/* Compact Trust Strip */}
          <section
            aria-label="Keunggulan layanan"
            className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4"
          >
            {[
              {
                Icon: Sparkles,
                title: 'Revisi Fleksibel & Rapi',
                desc: 'File desain & PPT editable, landing page responsif di semua layar.',
              },
              {
                Icon: ShieldCheck,
                title: 'Joki MLBB 100% Manual',
                desc: 'Dikerjakan worker asli tanpa cheat/script, data akun aman.',
              },
              {
                Icon: Clock,
                title: 'Proses Cepat & Transparan',
                desc: 'Tersedia opsi Express 24 jam dan update progres langsung via chat.',
              },
            ].map(({ Icon, title, desc }) => (
              <LiquidGlass
                key={title}
                radius={20}
                bezel={16}
                refraction={28}
                dispersion={0}
                blur={6}
                saturation={165}
                tint="rgba(11, 20, 56, 0.42)"
                contentClassName="flex items-start gap-3 p-3.5 sm:p-4"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-sky-400/20 text-cyan-200 sm:h-9 sm:w-9">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-[13.5px] font-bold text-white sm:text-sm">{title}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-sky-100/80">{desc}</p>
                </div>
              </LiquidGlass>
            ))}
          </section>

          {/* Interactive Order Calculator & Checkout */}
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

        {/* Clean Minimal Footer */}
        <footer className="mt-12 border-t border-white/15 pt-6 text-center text-xs text-sky-100/80">
          <p className="font-['Unbounded'] text-sm font-extrabold tracking-wider text-sky-200">
            {BRAND_CONFIG.brandName}
          </p>
          <p className="mt-1">{BRAND_CONFIG.tagline}</p>
          <p className="mt-2 text-slate-300/80">
            Jam Operasional: {BRAND_CONFIG.operatingHours} | WhatsApp: {BRAND_CONFIG.whatsappDisplay}
          </p>
        </footer>
      </div>

      {/* Compact Single-Row Floating Sticky Estimator Bar */}
      {cart.length > 0 && !isCalcVisible && (
        <aside
          aria-label="Ringkasan cepat paket terpilih"
          className="fixed inset-x-0 bottom-3 z-40 mx-auto max-w-[920px] px-3 sm:px-4"
        >
          <LiquidGlass
            radius={20}
            bezel={18}
            refraction={38}
            dispersion={0}
            blur={10}
            saturation={175}
            tint="rgba(10, 18, 54, 0.78)"
            contentClassName="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-400/25 font-['Unbounded'] text-xs font-black text-cyan-200 sm:h-9 sm:w-9 sm:text-sm">
                {cart.length}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[10.5px] font-medium text-sky-100/75 sm:text-[11px]">
                  {speed === 'express' ? 'Express +25%' : 'Total Estimasi'}
                </p>
                <p className="truncate font-['Montserrat'] text-sm font-extrabold text-white sm:text-base">
                  {formatIDR(cartTotals.grandTotal)}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() =>
                  setPreviewState({ open: true, items: cart, message: cartMessage })
                }
                aria-label="Preview pesan order"
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-2.5 text-xs font-bold text-sky-100 hover:bg-white/18 sm:min-h-[42px] sm:px-3"
              >
                <Eye className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                <span className="hidden sm:inline">Preview</span>
              </button>
              <a
                href="#kalkulator"
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-3.5 text-xs font-extrabold text-slate-950 shadow-[0_0_16px_rgba(47,211,242,0.4)] hover:brightness-110 sm:min-h-[42px] sm:px-4"
              >
                Order →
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

      {/* Accessible Toast Notification */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-3 top-20 z-50 flex justify-end sm:inset-x-auto sm:right-4"
      >
        {toastMessage && (
          <div className="flex items-center gap-2 rounded-xl border border-white/30 bg-[#0a164a]/92 px-3.5 py-2 text-xs font-semibold text-sky-100 shadow-[0_12px_28px_rgba(0,0,0,0.6)] backdrop-blur-md">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
}
