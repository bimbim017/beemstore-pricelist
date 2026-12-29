import { useMemo, useState } from 'react';
import { Copy, Eye, MessageCircle, Minus, Plus, Trash2 } from 'lucide-react';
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

const CATEGORY_TABS: { id: CategoryId; label: string }[] = [
  { id: 'desain', label: 'Desain' },
  { id: 'infografis', label: 'Infografis' },
  { id: 'presentasi', label: 'PPT' },
  { id: 'landing-page', label: 'Web' },
  { id: 'undangan-digital', label: 'Undangan' },
  { id: 'mlbb', label: 'MLBB' },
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
          title: qty === 6 ? 'Paket 6 Feed IG' : 'Infografis & Feed',
          detail: `${qty} slide (${pricing.tierLabel})`,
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
          title: 'Presentasi & PPT',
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
          title: calc.webFullCustom ? 'Landing Page Full Custom' : 'Landing Page',
          detail: calc.webFullCustom
            ? 'Full custom + deploy'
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
          detail: extras.length > 0 ? `Plus ${extras.join(' + ')}` : '1 paket',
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
            title: 'Joki MLBB Mythic Grading (10×)',
            detail: calc.mlbbReqHero ? '10 match + Req Hero' : '10 match grading',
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
            title: 'Push WR Classic MLBB',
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
          detail: `${count} bintang @ ${formatIDR(unit)}${calc.mlbbReqHero ? ' + Req Hero' : ''}`,
          unitPrice: unit,
          qty: count,
          unitLabel: 'bintang',
          subtotal: unit * count,
        };
      }
    }
  }, [calc]);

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
      className="scroll-mt-24 pt-2"
    >
      <LiquidGlass
        radius={24}
        bezel={20}
        refraction={24}
        dispersion={0}
        blur={10}
        saturation={140}
        tint="rgba(248, 250, 252, 0.90)"
        contentClassName="p-5 sm:p-7"
      >
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h2
              id="calculator-heading"
              className="category-heading text-xl uppercase tracking-wide sm:text-2xl"
            >
              HITUNG ESTIMASI
            </h2>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              Atur layanan dan jumlahnya, lalu kirim langsung ke WhatsApp.
            </p>
          </div>

          {cart.length > 0 && (
            <button
              type="button"
              onClick={onClearCart}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Reset ({cart.length})
            </button>
          )}
        </div>

        <form onSubmit={handleSubmitWhatsApp} aria-labelledby="calculator-heading" noValidate>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* LEFT: Clean Configurator */}
            <div className="space-y-5 lg:col-span-7">
              <fieldset>
                <legend className="visually-hidden">Pilih kategori layanan</legend>
                <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                  {CATEGORY_TABS.map(({ id, label }) => {
                    const active = calc.activeCategory === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => calc.setActiveCategory(id)}
                        aria-pressed={active}
                        className={`min-h-[42px] rounded-xl border px-2 text-xs font-semibold transition ${
                          active
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:text-slate-950'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Category-specific fields */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                {calc.activeCategory === 'desain' && (
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="desain-select" className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Jenis Desain
                      </label>
                      <select
                        id="desain-select"
                        name="desainType"
                        value={calc.desainItemId}
                        onChange={(e) => calc.setDesainItemId(e.target.value)}
                        className="min-h-[46px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900"
                      >
                        {DESAIN_ITEMS.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name} ({formatIDR(item.price)})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <label htmlFor="desain-qty" className="text-xs font-semibold text-slate-700">
                        Jumlah
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => calc.setDesainQty(Math.max(1, calc.desainQty - 1))}
                          aria-label="Kurangi jumlah desain"
                          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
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
                          className="min-h-[40px] w-16 rounded-xl border border-slate-200 bg-slate-50 text-center text-sm font-bold text-slate-900"
                        />
                        <button
                          type="button"
                          onClick={() => calc.setDesainQty(Math.min(50, calc.desainQty + 1))}
                          aria-label="Tambah jumlah desain"
                          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {calc.activeCategory === 'infografis' && (
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="info-slides" className="text-xs font-semibold text-slate-700">
                        Jumlah Slide
                      </label>
                      <span className="text-sm font-bold text-blue-600">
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
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <span>{infoPricing.tierLabel}</span>
                      <button
                        type="button"
                        onClick={() => calc.setInfografisSlides(6)}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-blue-700 hover:bg-blue-50"
                      >
                        Paket 6 Feed (Rp 135rb)
                      </button>
                    </div>
                  </div>
                )}

                {calc.activeCategory === 'presentasi' && (
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="ppt-slides" className="text-xs font-semibold text-slate-700">
                        Jumlah Slide PPT
                      </label>
                      <span className="text-sm font-bold text-blue-600">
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
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <span>
                        {pptTier.tierLabel}: {formatIDR(pptTier.unitPrice)}/slide
                      </span>
                      <div className="flex gap-1.5">
                        {[10, 25, 45].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => calc.setPptSlides(preset)}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-medium text-slate-700 hover:border-blue-400"
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {calc.activeCategory === 'landing-page' && (
                  <div className="space-y-4">
                    <fieldset>
                      <legend className="mb-2 text-xs font-semibold text-slate-700">
                        Tipe Paket
                      </legend>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <label
                          className={`flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-xl border px-3 text-xs font-medium transition sm:text-sm ${
                            !calc.webFullCustom
                              ? 'border-blue-500 bg-blue-50 text-slate-950'
                              : 'border-slate-200 bg-slate-50 text-slate-700'
                          }`}
                        >
                          <input
                            type="radio"
                            name="webPlan"
                            checked={!calc.webFullCustom}
                            onChange={() => calc.setWebFullCustom(false)}
                            className="h-4 w-4 accent-blue-600"
                          />
                          <span>Hitung per Blok</span>
                        </label>
                        <label
                          className={`flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-xl border px-3 text-xs font-medium transition sm:text-sm ${
                            calc.webFullCustom
                              ? 'border-blue-500 bg-blue-50 text-slate-950'
                              : 'border-slate-200 bg-slate-50 text-slate-700'
                          }`}
                        >
                          <input
                            type="radio"
                            name="webPlan"
                            checked={calc.webFullCustom}
                            onChange={() => calc.setWebFullCustom(true)}
                            className="h-4 w-4 accent-blue-600"
                          />
                          <span>Full Custom + Deploy (Rp 590rb)</span>
                        </label>
                      </div>
                    </fieldset>

                    {!calc.webFullCustom && (
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <label htmlFor="web-blocks" className="text-xs font-semibold text-slate-700">
                            Jumlah Blok / Section
                          </label>
                          <span className="text-sm font-bold text-blue-600">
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
                        <p className="text-xs text-slate-500">
                          {webPricing.tierLabel}: {formatIDR(webPricing.unitPrice)}/blok
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {calc.activeCategory === 'undangan-digital' && (
                  <div className="space-y-3.5">
                    <fieldset>
                      <legend className="mb-2 text-xs font-semibold text-slate-700">
                        Paket Undangan Digital
                      </legend>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {UNDANGAN_PACKAGES.map((pkg) => {
                          const selected = calc.undanganPackageId === pkg.id;
                          return (
                            <label
                              key={pkg.id}
                              className={`flex min-h-[54px] cursor-pointer flex-col justify-between gap-1 rounded-xl border px-3 py-2.5 text-xs transition ${
                                selected
                                  ? 'border-blue-500 bg-blue-50 text-slate-950'
                                  : 'border-slate-200 bg-slate-50 text-slate-700'
                              }`}
                            >
                              <span className="flex items-center justify-between gap-2">
                                <span className="flex items-center gap-2 font-semibold">
                                  <input
                                    type="radio"
                                    name="undanganPkg"
                                    value={pkg.id}
                                    checked={selected}
                                    onChange={() => calc.setUndanganPackageId(pkg.id)}
                                    className="h-4 w-4 accent-blue-600"
                                  />
                                  <span>{pkg.name}</span>
                                </span>
                                <span className="shrink-0 font-bold text-blue-600">
                                  {formatIDR(pkg.price)}
                                </span>
                              </span>
                              <span className="pl-6 text-[11px] leading-snug text-slate-500">
                                {pkg.desc}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    {calc.undanganPackageId === 'undangan-basic' && (
                      <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs sm:text-sm">
                        <span className="flex items-center gap-2.5 text-slate-800">
                          <input
                            type="checkbox"
                            name="undanganAddMusic"
                            checked={calc.undanganAddMusic}
                            onChange={(e) => calc.setUndanganAddMusic(e.target.checked)}
                            className="h-4 w-4 accent-blue-600"
                          />
                          <span>Tambah Musik &amp; Galeri</span>
                        </span>
                        <span className="font-bold text-blue-600">+Rp 15.000</span>
                      </label>
                    )}

                    {calc.undanganPackageId !== 'undangan-video' && (
                      <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs sm:text-sm">
                        <span className="flex items-center gap-2.5 text-slate-800">
                          <input
                            type="checkbox"
                            name="undanganAddDomain"
                            checked={calc.undanganAddDomain}
                            onChange={(e) => calc.setUndanganAddDomain(e.target.checked)}
                            className="h-4 w-4 accent-blue-600"
                          />
                          <span>Custom Domain .com</span>
                        </span>
                        <span className="font-bold text-blue-600">+Rp 145.000</span>
                      </label>
                    )}
                  </div>
                )}

                {calc.activeCategory === 'mlbb' && (
                  <div className="space-y-3.5">
                    <fieldset>
                      <legend className="mb-2 text-xs font-semibold text-slate-700">
                        Mode Joki
                      </legend>
                      <div className="grid grid-cols-2 gap-2">
                        {(
                          [
                            { id: 'rank', label: 'Push Rank / ★' },
                            { id: 'grading', label: 'Mythic Grading (10×)' },
                            { id: 'mabar', label: 'Mabar Ranked' },
                            { id: 'classic', label: 'Push WR Classic' },
                          ] as { id: MlbbMode; label: string }[]
                        ).map((opt) => (
                          <label
                            key={opt.id}
                            className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-medium transition sm:text-sm ${
                              calc.mlbbMode === opt.id
                                ? 'border-blue-500 bg-blue-50 text-slate-950'
                                : 'border-slate-200 bg-slate-50 text-slate-700'
                            }`}
                          >
                            <input
                              type="radio"
                              name="mlbbMode"
                              value={opt.id}
                              checked={calc.mlbbMode === opt.id}
                              onChange={() => calc.setMlbbMode(opt.id)}
                              className="h-4 w-4 accent-blue-600"
                            />
                            <span>{opt.label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    {calc.mlbbMode === 'rank' && (
                      <fieldset>
                        <legend className="mb-2 text-xs font-semibold text-slate-700">
                          Tier Rank
                        </legend>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {MLBB_RANK_TIERS.map((tier) => (
                            <label
                              key={tier.id}
                              className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 text-xs transition ${
                                calc.mlbbTierId === tier.id
                                  ? 'border-blue-500 bg-blue-50 text-slate-950'
                                  : 'border-slate-200 bg-slate-50 text-slate-700'
                              }`}
                            >
                              <span className="flex items-center gap-2 font-medium">
                                <input
                                  type="radio"
                                  name="mlbbTier"
                                  value={tier.id}
                                  checked={calc.mlbbTierId === tier.id}
                                  onChange={() => calc.setMlbbTierId(tier.id)}
                                  className="h-4 w-4 accent-blue-600"
                                />
                                <span>{tier.label}</span>
                              </span>
                              <span className="font-bold text-blue-600">
                                {formatIDR(tier.pricePerStar)}/★
                              </span>
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    )}

                    {calc.mlbbMode !== 'grading' && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label htmlFor="mlbb-count" className="text-xs font-semibold text-slate-700">
                            {calc.mlbbMode === 'rank' ? 'Jumlah Bintang' : 'Jumlah Match'}
                          </label>
                          <span className="text-sm font-bold text-blue-600">
                            {calc.mlbbCount} {calc.mlbbMode === 'rank' ? '★' : 'match'}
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

                    <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs sm:text-sm">
                      <span className="flex items-center gap-2.5 text-slate-800">
                        <input
                          type="checkbox"
                          name="mlbbReqHero"
                          checked={calc.mlbbReqHero}
                          onChange={(e) => calc.setMlbbReqHero(e.target.checked)}
                          className="h-4 w-4 accent-blue-600"
                        />
                        <span>Request Hero / MVP</span>
                      </span>
                      <span className="font-bold text-blue-600">
                        +{calc.mlbbMode === 'grading' ? 'Rp 20.000' : 'Rp 2.000/match'}
                      </span>
                    </label>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3.5">
                  <div>
                    <p className="text-[11px] text-slate-500">Subtotal item</p>
                    <p className="font-['Montserrat'] text-base font-extrabold text-blue-600 tabular-nums">
                      {formatIDR(currentDraftItem.subtotal)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddCartItem(currentDraftItem)}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Tambah ke Daftar
                  </button>
                </div>
              </div>

              {/* Speed option */}
              <fieldset>
                <legend className="mb-2 text-xs font-semibold text-slate-700">
                  Pengerjaan
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  <label
                    className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition sm:text-sm ${
                      speed === 'reguler'
                        ? 'border-blue-500 bg-blue-50 text-slate-950'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <input
                        type="radio"
                        name="speedOption"
                        value="reguler"
                        checked={speed === 'reguler'}
                        onChange={() => setSpeed('reguler')}
                        className="h-4 w-4 accent-blue-600"
                      />
                      <span>Reguler</span>
                    </span>
                    <span className="text-[11px] text-slate-500">Standar</span>
                  </label>

                  <label
                    className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition sm:text-sm ${
                      speed === 'express'
                        ? 'border-blue-500 bg-blue-50 text-slate-950'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <input
                        type="radio"
                        name="speedOption"
                        value="express"
                        checked={speed === 'express'}
                        onChange={() => setSpeed('express')}
                        className="h-4 w-4 accent-blue-600"
                      />
                      <span>Express 24 Jam</span>
                    </span>
                    <span className="text-[11px] font-bold text-blue-600">+25%</span>
                  </label>
                </div>
              </fieldset>

              {/* Brief Inputs */}
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="order-name" className="mb-1 block text-xs font-medium text-slate-600">
                      Nama (opsional)
                    </label>
                    <input
                      id="order-name"
                      name="customerName"
                      type="text"
                      autoComplete="name"
                      enterKeyHint="next"
                      placeholder="Nama panggilan"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      onBlur={() => setNameTouched(true)}
                      aria-invalid={nameTouched && customerName.length > 0 && customerName.trim().length < 2}
                      className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-400"
                    />
                  </div>

                  <div>
                    <label htmlFor="order-deadline" className="mb-1 block text-xs font-medium text-slate-600">
                      Deadline (opsional)
                    </label>
                    <input
                      id="order-deadline"
                      name="deadline"
                      type="text"
                      enterKeyHint="next"
                      placeholder="Misal: Besok, 19.00"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {hasMlbbInOrder && (
                  <div>
                    <label htmlFor="mlbb-userid" className="mb-1 block text-xs font-medium text-blue-700">
                      User ID &amp; Server MLBB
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
                      className="min-h-[44px] w-full rounded-xl border border-blue-300 bg-blue-50/40 px-3 text-sm text-slate-900 placeholder:text-slate-400"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="order-notes" className="mb-1 block text-xs font-medium text-slate-600">
                    Catatan / Brief
                  </label>
                  <textarea
                    id="order-notes"
                    name="notes"
                    rows={2}
                    placeholder="Tulis tema warna, ukuran, atau req hero..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>
            </div>

            {/* RIGHT: Concise Summary & WhatsApp Checkout */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 lg:sticky lg:top-20 lg:col-span-5 lg:self-start">
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="font-['Montserrat'] text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Ringkasan Order
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    {isUsingDraftOnly ? '1 layanan' : `${cart.length} layanan`}
                  </span>
                </div>

                <ul className="space-y-2">
                  {effectiveItems.map((item) => (
                    <li
                      key={item.key}
                      className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                          <p className="text-xs text-slate-500">{item.detail}</p>
                        </div>
                        <p className="shrink-0 font-['Montserrat'] text-sm font-bold text-blue-600 tabular-nums">
                          {formatIDR(item.subtotal)}
                        </p>
                      </div>

                      {!isUsingDraftOnly && (
                        <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onUpdateCartQty(item.key, -1)}
                              aria-label={`Kurangi ${item.title}`}
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-100"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-6 text-center text-xs font-bold text-slate-900">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateCartQty(item.key, 1)}
                              aria-label={`Tambah ${item.title}`}
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-100"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveCartItem(item.key)}
                            className="text-xs text-slate-500 hover:text-rose-600"
                          >
                            Hapus
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 space-y-3 border-t border-slate-200 pt-4">
                <div className="space-y-1 text-sm">
                  {totals.expressFee > 0 && (
                    <>
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>Subtotal</span>
                        <span className="tabular-nums">{formatIDR(totals.baseTotal)}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-blue-700">
                        <span>Express (+25%)</span>
                        <span className="tabular-nums">+{formatIDR(totals.expressFee)}</span>
                      </div>
                    </>
                  )}
                  <div className="flex items-baseline justify-between pt-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Total Estimasi
                    </span>
                    <span className="font-['Unbounded'] text-xl font-black tracking-tight text-slate-950 tabular-nums sm:text-2xl">
                      {formatIDR(totals.grandTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 active:scale-[0.99]"
                >
                  <MessageCircle className="h-4 w-4 stroke-[2.3]" aria-hidden="true" />
                  Order via WhatsApp
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenPreview(effectiveItems, formattedMessage)}
                    className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Preview Pesan
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopyMessage(formattedMessage)}
                    className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Salin Teks
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </LiquidGlass>
    </section>
  );
}
