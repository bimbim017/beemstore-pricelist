import { useMemo, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  Gamepad2,
  Heart,
  Layers,
  Layout,
  MessageCircle,
  Minus,
  Palette,
  Plus,
  Presentation,
  ShoppingBag,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  CATEGORY_META,
  DESAIN_ITEMS,
  MLBB_RANK_TIERS,
  UNDANGAN_PACKAGES,
  buildOrderMessage,
  buildWhatsAppUrl,
  calculateOrderTotals,
  formatIDR,
  getInfografisPricing,
  getLandingPagePricing,
  getPptUnitPrice,
  type CartItem,
  type CategoryId,
  type MlbbMode,
  type SpeedOption,
} from '../data/services';
import { LiquidGlass } from './LiquidGlass';

export interface CalculatorExternalState {
  activeCategory: CategoryId;
  setActiveCategory: (cat: CategoryId) => void;
  desainItemId: string;
  setDesainItemId: (id: string) => void;
  desainQty: number;
  setDesainQty: (qty: number) => void;
  infografisSlides: number;
  setInfografisSlides: (qty: number) => void;
  pptSlides: number;
  setPptSlides: (qty: number) => void;
  webBlocks: number;
  setWebBlocks: (qty: number) => void;
  webFullCustom: boolean;
  setWebFullCustom: (val: boolean) => void;
  undanganPackageId: string;
  setUndanganPackageId: (id: string) => void;
  undanganAddMusic: boolean;
  setUndanganAddMusic: (val: boolean) => void;
  undanganAddDomain: boolean;
  setUndanganAddDomain: (val: boolean) => void;
  mlbbMode: MlbbMode;
  setMlbbMode: (mode: MlbbMode) => void;
  mlbbTierId: string;
  setMlbbTierId: (tierId: string) => void;
  mlbbCount: number;
  setMlbbCount: (qty: number) => void;
  mlbbReqHero: boolean;
  setMlbbReqHero: (val: boolean) => void;
}

interface OrderCalculatorProps {
  calc: CalculatorExternalState;
  cart: CartItem[];
  speed: SpeedOption;
  setSpeed: (s: SpeedOption) => void;
  customerName: string;
  setCustomerName: (v: string) => void;
  deadline: string;
  setDeadline: (v: string) => void;
  mlbbUserId: string;
  setMlbbUserId: (v: string) => void;
  notes: string;
  setNotes: (v: string) => void;
  onAddCartItem: (item: CartItem) => void;
  onUpdateCartQty: (key: string, delta: number) => void;
  onRemoveCartItem: (key: string) => void;
  onClearCart: () => void;
  onOpenPreview: (items: CartItem[], message: string) => void;
  onCopyMessage: (message: string, label?: string) => void;
}

const CATEGORY_TABS: { id: CategoryId; label: string; Icon: typeof Palette }[] = [
  { id: 'desain', label: 'Desain', Icon: Palette },
  { id: 'infografis', label: 'Infografis', Icon: Layers },
  { id: 'presentasi', label: 'PPT', Icon: Presentation },
  { id: 'landing-page', label: 'Landing Page', Icon: Layout },
  { id: 'undangan-digital', label: 'Undangan', Icon: Heart },
  { id: 'mlbb', label: 'Joki MLBB', Icon: Gamepad2 },
];

export function OrderCalculator({
  calc,
  cart,
  speed,
  setSpeed,
  customerName,
  setCustomerName,
  deadline,
  setDeadline,
  mlbbUserId,
  setMlbbUserId,
  notes,
  setNotes,
  onAddCartItem,
  onUpdateCartQty,
  onRemoveCartItem,
  onClearCart,
  onOpenPreview,
  onCopyMessage,
}: OrderCalculatorProps) {
  const [nameTouched, setNameTouched] = useState(false);

  // Build live configured item for whichever category tab is active
  const currentDraftItem: CartItem = useMemo(() => {
    switch (calc.activeCategory) {
      case 'desain': {
        const chosen = DESAIN_ITEMS.find((d) => d.id === calc.desainItemId) ?? DESAIN_ITEMS[0];
        const qty = Math.max(1, calc.desainQty);
        return {
          key: `desain-${chosen.id}`,
          category: 'desain',
          categoryLabel: CATEGORY_META.desain.shortLabel,
          title: chosen.name,
          detail: `${qty}× ${chosen.unit ?? 'desain'}`,
          unitPrice: chosen.price,
          qty,
          unitLabel: chosen.unit ?? 'desain',
          subtotal: chosen.price * qty,
        };
      }
      case 'infografis': {
        const qty = Math.max(1, calc.infografisSlides);
        const pricing = getInfografisPricing(qty);
        return {
          key: `infografis-${qty === 6 ? 'paket6' : 'custom'}`,
          category: 'infografis',
          categoryLabel: CATEGORY_META.infografis.shortLabel,
          title: qty === 6 ? 'Paket 6 Feed IG / Infografis' : 'Infografis & Konten Feed',
          detail: `${qty} slide, ${pricing.tierLabel}`,
          unitPrice: pricing.unitPrice,
          qty,
          unitLabel: 'slide',
          subtotal: pricing.subtotal,
        };
      }
      case 'presentasi': {
        const slides = Math.max(5, calc.pptSlides);
        const { unitPrice, tierLabel } = getPptUnitPrice(slides);
        return {
          key: 'presentasi-ppt',
          category: 'presentasi',
          categoryLabel: CATEGORY_META.presentasi.shortLabel,
          title: 'Presentasi & PPT Custom',
          detail: `${slides} slide @ ${formatIDR(unitPrice)} (${tierLabel})`,
          unitPrice,
          qty: slides,
          unitLabel: 'slide',
          subtotal: slides * unitPrice,
        };
      }
      case 'landing-page': {
        const blocks = Math.max(2, calc.webBlocks);
        const pricing = getLandingPagePricing(blocks, calc.webFullCustom);
        return {
          key: calc.webFullCustom ? 'web-full-custom' : 'web-blocks',
          category: 'landing-page',
          categoryLabel: CATEGORY_META['landing-page'].shortLabel,
          title: calc.webFullCustom ? 'Landing Page Full Custom + Deploy' : 'Landing Page Custom',
          detail: calc.webFullCustom
            ? 'Full custom UI + Deploy online'
            : `${blocks} blok @ ${formatIDR(pricing.unitPrice)}`,
          unitPrice: pricing.unitPrice,
          qty: calc.webFullCustom ? 1 : blocks,
          unitLabel: calc.webFullCustom ? 'paket' : 'blok',
          subtotal: pricing.subtotal,
        };
      }
      case 'undangan-digital': {
        const pkg =
          UNDANGAN_PACKAGES.find((p) => p.id === calc.undanganPackageId) ?? UNDANGAN_PACKAGES[1];
        const musicFee = calc.undanganAddMusic && pkg.id === 'undangan-basic' ? 15000 : 0;
        const domainFee = calc.undanganAddDomain && pkg.id !== 'undangan-video' ? 145000 : 0;
        const total = pkg.price + musicFee + domainFee;
        const extras: string[] = [];
        if (musicFee > 0) extras.push('Musik & Galeri');
        if (domainFee > 0) extras.push('Domain .com');
        return {
          key: `undangan-${pkg.id}-${musicFee ? 'm' : ''}${domainFee ? 'd' : ''}`,
          category: 'undangan-digital',
          categoryLabel: CATEGORY_META['undangan-digital'].shortLabel,
          title: pkg.name,
          detail: extras.length > 0 ? `Plus ${extras.join(' + ')}` : '1 paket siap pakai',
          unitPrice: total,
          qty: 1,
          unitLabel: 'paket',
          subtotal: total,
        };
      }
      case 'mlbb': {
        const count = Math.max(1, calc.mlbbCount);
        const heroExtra = calc.mlbbReqHero ? 2000 : 0;

        if (calc.mlbbMode === 'grading') {
          const base = 75000 + (calc.mlbbReqHero ? 20000 : 0);
          return {
            key: `mlbb-grading-${calc.mlbbReqHero ? 'hero' : 'std'}`,
            category: 'mlbb',
            categoryLabel: CATEGORY_META.mlbb.shortLabel,
            title: 'Joki MLBB Mythic Grading (10 Match)',
            detail: calc.mlbbReqHero ? '10 match + Request Hero/MVP' : '10 match grading penuh',
            unitPrice: base,
            qty: 1,
            unitLabel: 'paket',
            subtotal: base,
          };
        }

        if (calc.mlbbMode === 'mabar') {
          const unit = 9000 + heroExtra;
          return {
            key: `mlbb-mabar-${calc.mlbbReqHero ? 'hero' : 'std'}`,
            category: 'mlbb',
            categoryLabel: CATEGORY_META.mlbb.shortLabel,
            title: 'Jasa Mabar Ranked MLBB',
            detail: `${count} match${calc.mlbbReqHero ? ' + Req Hero' : ''}`,
            unitPrice: unit,
            qty: count,
            unitLabel: 'match',
            subtotal: unit * count,
          };
        }

        if (calc.mlbbMode === 'classic') {
          const unit = 5000 + heroExtra;
          return {
            key: `mlbb-classic-${calc.mlbbReqHero ? 'hero' : 'std'}`,
            category: 'mlbb',
            categoryLabel: CATEGORY_META.mlbb.shortLabel,
            title: 'Push Winrate Classic MLBB',
            detail: `${count} match${calc.mlbbReqHero ? ' + Req Hero' : ''}`,
            unitPrice: unit,
            qty: count,
            unitLabel: 'match',
            subtotal: unit * count,
          };
        }

        const tier = MLBB_RANK_TIERS.find((t) => t.id === calc.mlbbTierId) ?? MLBB_RANK_TIERS[1];
        const unit = tier.pricePerStar + heroExtra;
        return {
          key: `mlbb-rank-${tier.id}-${calc.mlbbReqHero ? 'hero' : 'std'}`,
          category: 'mlbb',
          categoryLabel: CATEGORY_META.mlbb.shortLabel,
          title: `Joki Rank MLBB (${tier.label})`,
          detail: `${count} bintang @ ${formatIDR(unit)}${calc.mlbbReqHero ? ' (incl. Req Hero)' : ''}`,
          unitPrice: unit,
          qty: count,
          unitLabel: 'bintang',
          subtotal: unit * count,
        };
      }
    }
  }, [calc]);

  // If cart has items, checkout uses cart; otherwise checkout seamlessly uses the live configured draft
  const effectiveItems = cart.length > 0 ? cart : [currentDraftItem];
  const isUsingDraftOnly = cart.length === 0;
  const hasMlbbInOrder = effectiveItems.some((item) => item.category === 'mlbb');

  const totals = useMemo(
    () => calculateOrderTotals(effectiveItems, speed),
    [effectiveItems, speed]
  );

  const formattedMessage = useMemo(
    () =>
      buildOrderMessage({
        items: effectiveItems,
        speed,
        customerName,
        deadline,
        mlbbUserId,
        notes,
      }),
    [effectiveItems, speed, customerName, deadline, mlbbUserId, notes]
  );

  const handleSubmitWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    window.open(buildWhatsAppUrl(formattedMessage), '_blank', 'noopener,noreferrer');
  };

  const pptTier = getPptUnitPrice(calc.pptSlides);
  const infoPricing = getInfografisPricing(calc.infografisSlides);
  const webPricing = getLandingPagePricing(calc.webBlocks, calc.webFullCustom);

  return (
    <section
      id="kalkulator"
      aria-labelledby="calculator-heading"
      className="scroll-mt-24 pt-6"
    >
      <LiquidGlass
        radius={30}
        bezel={28}
        refraction={38}
        dispersion={0.045}
        blur={8}
        saturation={185}
        tint="rgba(12, 18, 52, 0.42)"
        contentClassName="p-5 sm:p-8"
      >
        {/* Section Header */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-sky-300/20 pb-5">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-sky-300/30 bg-sky-400/12 px-3 py-1 text-xs font-semibold text-sky-200">
              <Calculator className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
              KALKULATOR ESTIMASI OTOMATIS
            </div>
            <h2
              id="calculator-heading"
              className="category-heading text-2xl uppercase tracking-wide sm:text-3xl"
            >
              HITUNG PAKET &amp; ORDER CEPAT
            </h2>
            <p className="mt-1 text-sm text-slate-300/85">
              Atur jumlah slide, blok web, undangan digital, atau bintang MLBB agar harga terhitung otomatis dan langsung jadi pesan order siap kirim.
            </p>
          </div>

          {cart.length > 0 && (
            <button
              type="button"
              onClick={onClearCart}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-rose-300/30 bg-rose-500/10 px-3.5 py-1.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Pilihan ({cart.length})
            </button>
          )}
        </div>

        <form onSubmit={handleSubmitWhatsApp} aria-labelledby="calculator-heading" noValidate>
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
            {/* LEFT COLUMN: Package Configurator */}
            <div className="space-y-6 lg:col-span-7">
              {/* Category Selector Tabs */}
              <fieldset>
                <legend className="mb-2.5 text-xs font-bold uppercase tracking-widest text-sky-200/80">
                  1. Pilih Kategori Layanan
                </legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                  {CATEGORY_TABS.map(({ id, label, Icon }) => {
                    const active = calc.activeCategory === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => calc.setActiveCategory(id)}
                        aria-pressed={active}
                        className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2.5 text-xs font-bold transition ${
                          active
                            ? 'border-sky-300 bg-gradient-to-b from-sky-400/28 to-blue-600/35 text-white shadow-[0_0_24px_rgba(56,189,248,0.3)]'
                            : 'border-sky-300/15 bg-slate-900/45 text-slate-300 hover:border-sky-300/40 hover:bg-slate-800/55 hover:text-white'
                        }`}
                      >
                        <Icon className={`h-4 w-4 ${active ? 'text-sky-300' : 'text-slate-400'}`} aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Dynamic Controls per Category */}
              <div className="rounded-2xl border border-sky-300/20 bg-[#070d2e]/75 p-4 sm:p-5">
                {calc.activeCategory === 'desain' && (
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="desain-select" className="mb-1.5 block text-sm font-semibold text-sky-100">
                        Jenis Desain / Poligrafi
                      </label>
                      <select
                        id="desain-select"
                        name="desainType"
                        value={calc.desainItemId}
                        onChange={(e) => calc.setDesainItemId(e.target.value)}
                        className="min-h-[48px] w-full rounded-xl border border-sky-300/30 bg-[#0b1544] px-3.5 text-white transition focus:border-sky-300"
                      >
                        {DESAIN_ITEMS.map((item) => (
                          <option key={item.id} value={item.id} className="bg-[#0b1544]">
                            {item.name} ({formatIDR(item.price)})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="desain-qty" className="mb-1.5 block text-sm font-semibold text-sky-100">
                        Jumlah Desain / Paket
                      </label>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => calc.setDesainQty(Math.max(1, calc.desainQty - 1))}
                          aria-label="Kurangi jumlah desain"
                          className="flex h-12 w-12 items-center justify-center rounded-xl border border-sky-300/30 bg-sky-400/10 text-white hover:bg-sky-400/25"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <input
                          id="desain-qty"
                          name="desainQty"
                          type="text"
                          inputMode="numeric"
                          value={calc.desainQty}
                          onChange={(e) => {
                            const num = parseInt(e.target.value.replace(/\D/g, ''), 10);
                            calc.setDesainQty(Number.isNaN(num) ? 1 : Math.min(50, Math.max(1, num)));
                          }}
                          className="min-h-[48px] w-24 rounded-xl border border-sky-300/30 bg-[#0b1544] text-center font-bold text-white"
                        />
                        <button
                          type="button"
                          onClick={() => calc.setDesainQty(Math.min(50, calc.desainQty + 1))}
                          aria-label="Tambah jumlah desain"
                          className="flex h-12 w-12 items-center justify-center rounded-xl border border-sky-300/30 bg-sky-400/10 text-white hover:bg-sky-400/25"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {calc.activeCategory === 'infografis' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="info-slides" className="text-sm font-semibold text-sky-100">
                        Jumlah Slide Infografis / Feed
                      </label>
                      <span className="rounded-full bg-sky-400/20 px-3 py-0.5 text-sm font-extrabold text-sky-200">
                        {calc.infografisSlides} slide
                      </span>
                    </div>
                    <input
                      id="info-slides"
                      name="infografisSlides"
                      type="range"
                      min={1}
                      max={15}
                      value={calc.infografisSlides}
                      onChange={(e) => calc.setInfografisSlides(Number(e.target.value))}
                      className="neon-range"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-200">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        {infoPricing.tierLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => calc.setInfografisSlides(6)}
                        className="rounded-lg border border-sky-300/30 bg-sky-400/10 px-2.5 py-1 font-semibold text-sky-200 hover:bg-sky-400/20"
                      >
                        Pakai Paket Hemat 6 Feed (Rp 135rb)
                      </button>
                    </div>
                  </div>
                )}

                {calc.activeCategory === 'presentasi' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="ppt-slides" className="text-sm font-semibold text-sky-100">
                        Total Slide Presentasi (PPT / Canva)
                      </label>
                      <span className="rounded-full bg-sky-400/20 px-3 py-0.5 text-sm font-extrabold text-sky-200">
                        {calc.pptSlides} slide
                      </span>
                    </div>
                    <input
                      id="ppt-slides"
                      name="pptSlides"
                      type="range"
                      min={5}
                      max={60}
                      value={calc.pptSlides}
                      onChange={(e) => calc.setPptSlides(Number(e.target.value))}
                      className="neon-range"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/18 px-2.5 py-1 font-semibold text-sky-200">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        {pptTier.tierLabel}: {formatIDR(pptTier.unitPrice)} / slide
                      </span>
                      <div className="flex gap-1.5">
                        {[10, 25, 45].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => calc.setPptSlides(preset)}
                            className="rounded-lg border border-sky-300/25 bg-white/5 px-2 py-1 font-semibold text-slate-200 hover:border-sky-300/60"
                          >
                            {preset} slide
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {calc.activeCategory === 'landing-page' && (
                  <div className="space-y-4">
                    <fieldset>
                      <legend className="mb-2 text-sm font-semibold text-sky-100">
                        Skema Paket Website
                      </legend>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <label
                          className={`flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm transition ${
                            !calc.webFullCustom
                              ? 'border-sky-300 bg-sky-400/18 text-white'
                              : 'border-sky-300/20 bg-[#0b1544]/70 text-slate-300'
                          }`}
                        >
                          <input
                            type="radio"
                            name="webPlan"
                            checked={!calc.webFullCustom}
                            onChange={() => calc.setWebFullCustom(false)}
                            className="h-4 w-4 accent-sky-400"
                          />
                          <span>Hitung per Blok / Section</span>
                        </label>
                        <label
                          className={`flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm transition ${
                            calc.webFullCustom
                              ? 'border-sky-300 bg-sky-400/18 text-white'
                              : 'border-sky-300/20 bg-[#0b1544]/70 text-slate-300'
                          }`}
                        >
                          <input
                            type="radio"
                            name="webPlan"
                            checked={calc.webFullCustom}
                            onChange={() => calc.setWebFullCustom(true)}
                            className="h-4 w-4 accent-sky-400"
                          />
                          <span>Full Custom + Deploy (Rp 590rb)</span>
                        </label>
                      </div>
                    </fieldset>

                    {!calc.webFullCustom && (
                      <div className="space-y-3 pt-1">
                        <div className="flex items-center justify-between">
                          <label htmlFor="web-blocks" className="text-sm font-semibold text-sky-100">
                            Jumlah Blok / Section
                          </label>
                          <span className="rounded-full bg-sky-400/20 px-3 py-0.5 text-sm font-extrabold text-sky-200">
                            {calc.webBlocks} blok
                          </span>
                        </div>
                        <input
                          id="web-blocks"
                          name="webBlocks"
                          type="range"
                          min={2}
                          max={10}
                          value={calc.webBlocks}
                          onChange={(e) => calc.setWebBlocks(Number(e.target.value))}
                          className="neon-range"
                        />
                        <p className="text-xs font-medium text-sky-200/85">
                          {webPricing.tierLabel}: {formatIDR(webPricing.unitPrice)} / blok (Hero, Fitur, Harga, Testimoni, CTA, dll.)
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {calc.activeCategory === 'undangan-digital' && (
                  <div className="space-y-4">
                    <fieldset>
                      <legend className="mb-2 text-sm font-semibold text-sky-100">
                        Pilih Paket Undangan Digital
                      </legend>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {UNDANGAN_PACKAGES.map((pkg) => {
                          const selected = calc.undanganPackageId === pkg.id;
                          return (
                            <label
                              key={pkg.id}
                              className={`flex min-h-[56px] cursor-pointer flex-col justify-between gap-1 rounded-xl border px-3.5 py-2.5 text-xs transition ${
                                selected
                                  ? 'border-pink-300/75 bg-pink-400/15 text-white'
                                  : 'border-sky-300/20 bg-[#0b1544]/70 text-slate-300 hover:border-sky-300/45'
                              }`}
                            >
                              <span className="flex items-center justify-between gap-2">
                                <span className="flex items-center gap-2 font-bold">
                                  <input
                                    type="radio"
                                    name="undanganPkg"
                                    value={pkg.id}
                                    checked={selected}
                                    onChange={() => calc.setUndanganPackageId(pkg.id)}
                                    className="h-4 w-4 accent-pink-400"
                                  />
                                  <span>{pkg.name}</span>
                                </span>
                                <span className="shrink-0 font-extrabold text-sky-300">
                                  {formatIDR(pkg.price)}
                                </span>
                              </span>
                              <span className="pl-6 text-[11px] leading-snug text-slate-300/80">
                                {pkg.desc}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    {calc.undanganPackageId === 'undangan-basic' && (
                      <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-sky-300/25 bg-sky-500/10 px-3.5 py-2.5 text-sm">
                        <span className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            name="undanganAddMusic"
                            checked={calc.undanganAddMusic}
                            onChange={(e) => calc.setUndanganAddMusic(e.target.checked)}
                            className="h-4 w-4 accent-sky-400"
                          />
                          <span className="font-medium text-sky-100">
                            Add-on Musik Latar &amp; Galeri Foto
                          </span>
                        </span>
                        <span className="text-xs font-bold text-sky-300">+Rp 15.000</span>
                      </label>
                    )}

                    {calc.undanganPackageId !== 'undangan-video' && (
                      <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-sky-300/25 bg-sky-500/10 px-3.5 py-2.5 text-sm">
                        <span className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            name="undanganAddDomain"
                            checked={calc.undanganAddDomain}
                            onChange={(e) => calc.setUndanganAddDomain(e.target.checked)}
                            className="h-4 w-4 accent-sky-400"
                          />
                          <span className="font-medium text-sky-100">
                            Upgrade Custom Domain .com (namaacara.com)
                          </span>
                        </span>
                        <span className="text-xs font-bold text-sky-300">+Rp 145.000</span>
                      </label>
                    )}
                  </div>
                )}

                {calc.activeCategory === 'mlbb' && (
                  <div className="space-y-4">
                    <fieldset>
                      <legend className="mb-2 text-sm font-semibold text-sky-100">
                        Mode Joki MLBB
                      </legend>
                      <div className="grid grid-cols-2 gap-2">
                        {(
                          [
                            { id: 'rank', label: 'Push Rank / ★' },
                            { id: 'grading', label: 'Mythic Grading (10×)' },
                            { id: 'mabar', label: 'Jasa Mabar Ranked' },
                            { id: 'classic', label: 'Push WR Classic' },
                          ] as { id: MlbbMode; label: string }[]
                        ).map((opt) => (
                          <label
                            key={opt.id}
                            className={`flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                              calc.mlbbMode === opt.id
                                ? 'border-amber-300/75 bg-amber-400/15 text-amber-100'
                                : 'border-sky-300/20 bg-[#0b1544]/70 text-slate-300 hover:border-sky-300/45'
                            }`}
                          >
                            <input
                              type="radio"
                              name="mlbbMode"
                              value={opt.id}
                              checked={calc.mlbbMode === opt.id}
                              onChange={() => calc.setMlbbMode(opt.id)}
                              className="h-4 w-4 accent-amber-400"
                            />
                            <span>{opt.label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    {calc.mlbbMode === 'rank' && (
                      <fieldset>
                        <legend className="mb-2 text-sm font-semibold text-sky-100">
                          Tier Rank Saat Ini
                        </legend>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {MLBB_RANK_TIERS.map((tier) => (
                            <label
                              key={tier.id}
                              className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition sm:text-sm ${
                                calc.mlbbTierId === tier.id
                                  ? 'border-sky-300 bg-sky-400/20 text-white'
                                  : 'border-sky-300/20 bg-[#0b1544]/65 text-slate-300'
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  name="mlbbTier"
                                  value={tier.id}
                                  checked={calc.mlbbTierId === tier.id}
                                  onChange={() => calc.setMlbbTierId(tier.id)}
                                  className="h-4 w-4 accent-sky-400"
                                />
                                <span className="font-semibold">{tier.label}</span>
                              </span>
                              <span className="font-bold text-sky-300">
                                {formatIDR(tier.pricePerStar)}/★
                              </span>
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    )}

                    {calc.mlbbMode !== 'grading' && (
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <label htmlFor="mlbb-count" className="text-sm font-semibold text-sky-100">
                            {calc.mlbbMode === 'rank' ? 'Target Jumlah Bintang (★)' : 'Jumlah Match'}
                          </label>
                          <span className="rounded-full bg-amber-400/20 px-3 py-0.5 text-sm font-extrabold text-amber-200">
                            {calc.mlbbCount} {calc.mlbbMode === 'rank' ? 'bintang' : 'match'}
                          </span>
                        </div>
                        <input
                          id="mlbb-count"
                          name="mlbbCount"
                          type="range"
                          min={1}
                          max={30}
                          value={calc.mlbbCount}
                          onChange={(e) => calc.setMlbbCount(Number(e.target.value))}
                          className="neon-range"
                        />
                      </div>
                    )}

                    <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-sky-300/25 bg-sky-500/10 px-3.5 py-2.5 text-sm">
                      <span className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          name="mlbbReqHero"
                          checked={calc.mlbbReqHero}
                          onChange={(e) => calc.setMlbbReqHero(e.target.checked)}
                          className="h-4 w-4 accent-sky-400"
                        />
                        <span className="font-medium text-sky-100">
                          Tambah Request Hero / Target MVP
                        </span>
                      </span>
                      <span className="text-xs font-bold text-amber-300">
                        +{calc.mlbbMode === 'grading' ? 'Rp 20.000' : 'Rp 2.000 / match'}
                      </span>
                    </label>
                  </div>
                )}

                {/* Draft subtotal & Add to Multi-Order Cart Button */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-sky-300/15 pt-4">
                  <div>
                    <p className="text-xs text-slate-300/80">Estimasi konfigurasi saat ini:</p>
                    <p className="font-['Montserrat'] text-lg font-extrabold text-sky-300">
                      {formatIDR(currentDraftItem.subtotal)}
                      <span className="ml-2 text-xs font-medium text-slate-300">
                        ({currentDraftItem.detail})
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddCartItem(currentDraftItem)}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-sky-300/60 bg-sky-400/20 px-4 py-2 text-sm font-bold text-white shadow-[0_0_20px_rgba(56,189,248,0.22)] transition hover:bg-sky-400/32"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Tambah ke Daftar Order
                  </button>
                </div>
              </div>

              {/* Speed Option Fieldset */}
              <fieldset>
                <legend className="mb-2.5 text-xs font-bold uppercase tracking-widest text-sky-200/80">
                  2. Kecepatan Pengerjaan
                </legend>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label
                    className={`flex min-h-[54px] cursor-pointer items-center justify-between gap-2 rounded-2xl border px-4 py-3 transition ${
                      speed === 'reguler'
                        ? 'border-sky-300 bg-sky-400/18 text-white'
                        : 'border-sky-300/18 bg-[#070d2e]/70 text-slate-300 hover:border-sky-300/40'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="speedOption"
                        value="reguler"
                        checked={speed === 'reguler'}
                        onChange={() => setSpeed('reguler')}
                        className="h-4 w-4 accent-sky-400"
                      />
                      <span>
                        <span className="block text-sm font-bold">Reguler</span>
                        <span className="block text-[11px] text-slate-300/80">
                          Antrean normal (1–3 hari)
                        </span>
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-200">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      Gratis
                    </span>
                  </label>

                  <label
                    className={`flex min-h-[54px] cursor-pointer items-center justify-between gap-2 rounded-2xl border px-4 py-3 transition ${
                      speed === 'express'
                        ? 'border-amber-300/80 bg-amber-400/16 text-white shadow-[0_0_22px_rgba(251,191,36,0.2)]'
                        : 'border-sky-300/18 bg-[#070d2e]/70 text-slate-300 hover:border-amber-300/45'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="speedOption"
                        value="express"
                        checked={speed === 'express'}
                        onChange={() => setSpeed('express')}
                        className="h-4 w-4 accent-amber-400"
                      />
                      <span>
                        <span className="block text-sm font-bold">Express Prioritas</span>
                        <span className="block text-[11px] text-slate-300/80">
                          Fast-track selesai ≤ 24 jam
                        </span>
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                      <Zap className="h-3 w-3" aria-hidden="true" />
                      +25%
                    </span>
                  </label>
                </div>
              </fieldset>

              {/* Optional Brief Inputs */}
              <div className="space-y-3.5 rounded-2xl border border-sky-300/18 bg-[#070d2e]/65 p-4 sm:p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-sky-200/80">
                  3. Data Singkat &amp; Brief (Opsional)
                </p>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="order-name" className="mb-1 block text-xs font-semibold text-sky-100">
                      Nama / Panggilan
                    </label>
                    <input
                      id="order-name"
                      name="customerName"
                      type="text"
                      autoComplete="name"
                      enterKeyHint="next"
                      placeholder="Contoh: Nabil"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      onBlur={() => setNameTouched(true)}
                      aria-invalid={nameTouched && customerName.length > 0 && customerName.trim().length < 2}
                      className="min-h-[48px] w-full rounded-xl border border-sky-300/25 bg-[#0b1544] px-3.5 text-white placeholder:text-slate-400/75"
                    />
                  </div>

                  <div>
                    <label htmlFor="order-deadline" className="mb-1 block text-xs font-semibold text-sky-100">
                      Target Deadline
                    </label>
                    <input
                      id="order-deadline"
                      name="deadline"
                      type="text"
                      enterKeyHint="next"
                      placeholder="Misal: Besok, 19.00"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="min-h-[48px] w-full rounded-xl border border-sky-300/25 bg-[#0b1544] px-3.5 text-white placeholder:text-slate-400/75"
                    />
                  </div>
                </div>

                {hasMlbbInOrder && (
                  <div>
                    <label htmlFor="mlbb-userid" className="mb-1 block text-xs font-semibold text-amber-200">
                      User ID &amp; Server MLBB (untuk Joki / Mabar)
                    </label>
                    <input
                      id="mlbb-userid"
                      name="mlbbUserId"
                      type="text"
                      inputMode="numeric"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="next"
                      placeholder="Contoh: 123456789 (2345)"
                      value={mlbbUserId}
                      onChange={(e) => setMlbbUserId(e.target.value)}
                      className="min-h-[48px] w-full rounded-xl border border-amber-300/35 bg-[#0b1544] px-3.5 text-white placeholder:text-slate-400/75"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="order-notes" className="mb-1 block text-xs font-semibold text-sky-100">
                    Catatan / Brief Singkat
                  </label>
                  <textarea
                    id="order-notes"
                    name="notes"
                    rows={2}
                    placeholder="Contoh: Tema warna biru neon, atau request hero Fanny / Ling..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border border-sky-300/25 bg-[#0b1544] px-3.5 py-2.5 text-white placeholder:text-slate-400/75"
                  />
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Live Summary & Auto-Filled Checkout */}
            <div className="flex flex-col justify-between rounded-2xl border border-sky-300/30 bg-gradient-to-b from-[#0d1954]/90 to-[#060c2d]/95 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] lg:sticky lg:top-6 lg:col-span-5 lg:self-start">
              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="h-4 w-4 text-sky-300" aria-hidden="true" />
                    <h3 className="font-['Montserrat'] text-sm font-extrabold uppercase tracking-wider text-sky-200">
                      Ringkasan Order
                    </h3>
                  </div>
                  <span className="rounded-full border border-sky-300/25 bg-sky-400/12 px-2.5 py-0.5 text-[11px] font-semibold text-sky-200">
                    {isUsingDraftOnly ? 'Preview Langsung' : `${cart.length} item terpilih`}
                  </span>
                </div>

                {/* Selected Items List */}
                <ul className="space-y-2.5">
                  {effectiveItems.map((item) => (
                    <li
                      key={item.key}
                      className="rounded-xl border border-sky-300/18 bg-white/[0.04] p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="inline-block rounded bg-sky-400/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-200">
                            {item.categoryLabel}
                          </span>
                          <p className="mt-1 text-sm font-bold text-white">{item.title}</p>
                          <p className="text-xs text-slate-300/80">{item.detail}</p>
                        </div>
                        <p className="shrink-0 font-['Montserrat'] text-sm font-extrabold text-sky-300">
                          {formatIDR(item.subtotal)}
                        </p>
                      </div>

                      {!isUsingDraftOnly && (
                        <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onUpdateCartQty(item.key, -1)}
                              aria-label={`Kurangi ${item.title}`}
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-sky-300/25 bg-white/5 text-white hover:bg-sky-400/20"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-7 text-center text-xs font-bold text-white">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateCartQty(item.key, 1)}
                              aria-label={`Tambah ${item.title}`}
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-sky-300/25 bg-white/5 text-white hover:bg-sky-400/20"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveCartItem(item.key)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-rose-300/90 hover:text-rose-200"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Hapus
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>

                {isUsingDraftOnly && (
                  <p className="mt-2.5 text-[11.5px] leading-relaxed text-sky-200/75">
                    Tips: Klik <strong>Tambah ke Daftar Order</strong> atau klik langsung item pada Price List di atas untuk menggabungkan beberapa jasa sekaligus (misal PPT + Joki MLBB).
                  </p>
                )}
              </div>

              {/* Price Breakdown & CTA Buttons */}
              <div className="mt-6 space-y-4 border-t border-sky-300/20 pt-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Subtotal Layanan</span>
                    <span className="font-semibold text-white">{formatIDR(totals.baseTotal)}</span>
                  </div>
                  {totals.expressFee > 0 && (
                    <div className="flex items-center justify-between text-amber-200">
                      <span>Express Prioritas (+25%)</span>
                      <span className="font-semibold">+{formatIDR(totals.expressFee)}</span>
                    </div>
                  )}
                  <div className="flex items-baseline justify-between pt-2">
                    <span className="text-sm font-bold uppercase tracking-wider text-sky-200">
                      Total Estimasi
                    </span>
                    <span className="font-['Unbounded'] text-2xl font-black tracking-tight text-sky-300 drop-shadow-[0_0_20px_rgba(56,189,248,0.45)] sm:text-[1.65rem]">
                      {formatIDR(totals.grandTotal)}
                    </span>
                  </div>
                </div>

                {/* Primary WhatsApp CTA */}
                <button
                  type="submit"
                  className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 px-5 py-3 text-sm font-extrabold tracking-wide text-slate-950 shadow-[0_10px_32px_rgba(16,185,129,0.42)] transition hover:brightness-110 active:scale-[0.99]"
                >
                  <MessageCircle className="h-5 w-5 stroke-[2.4]" aria-hidden="true" />
                  ORDER VIA WHATSAPP
                </button>

                {/* Preview & Copy Utility Buttons */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenPreview(effectiveItems, formattedMessage)}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-sky-300/25 bg-white/5 px-3 text-xs font-semibold text-sky-100 transition hover:bg-white/10"
                  >
                    <Eye className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                    Preview Pesan
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopyMessage(formattedMessage)}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-sky-300/25 bg-white/5 px-3 text-xs font-semibold text-sky-100 transition hover:bg-white/10"
                  >
                    <Copy className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                    Salin Format
                  </button>
                </div>

                <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-300/75">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  Konsultasi gratis dulu sebelum DP / pembayaran.
                </p>
              </div>
            </div>
          </div>
        </form>
      </LiquidGlass>
    </section>
  );
}
