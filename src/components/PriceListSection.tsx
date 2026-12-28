import { Check, Heart, Plus, ShieldCheck, Sparkles, Swords } from 'lucide-react';
import {
  DESAIN_ITEMS,
  INFOGRAFIS_ITEMS,
  INFOGRAFIS_PERKS,
  LANDING_PAGE_ITEMS,
  MLBB_ITEMS,
  PRESENTASI_ITEMS,
  UNDANGAN_ITEMS,
  formatIDR,
  type CategoryId,
  type PriceItem,
} from '../data/services';
import {
  DesainPosterFan,
  InfografisProductFan,
  LandingLaptopMockup,
  MlbbEsportsFan,
  PresentasiSlideFan,
  UndanganPhoneFan,
} from './CategoryVisuals';
import { LiquidGlass } from './LiquidGlass';

interface PriceListSectionProps {
  activeFilter: CategoryId | 'all';
  selectedItemIds: Set<string>;
  onSelectPriceItem: (item: PriceItem) => void;
}

function PriceRowButton({
  item,
  isSelected,
  onSelect,
  compact = false,
}: {
  item: PriceItem;
  isSelected: boolean;
  onSelect: (item: PriceItem) => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className={`group flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
        isSelected
          ? 'bg-sky-300/22 ring-1 ring-sky-200/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
          : 'hover:bg-white/10 active:bg-sky-400/18'
      }`}
      aria-pressed={isSelected}
    >
      <span
        className={`text-slate-100/95 transition-colors group-hover:text-white ${
          compact ? 'text-[13px] lg:text-[13.5px]' : 'text-[14px] sm:text-[15px]'
        }`}
      >
        {item.name}
      </span>

      <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
        <span className="text-right">
          <span className="font-['Montserrat'] text-[13.5px] font-extrabold tracking-tight text-sky-300 lg:text-[14.5px]">
            {formatIDR(item.price)}
          </span>
          {item.unit && (
            <span className="ml-1 text-[11px] font-normal text-sky-100/75">
              {item.unit}
            </span>
          )}
        </span>
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all ${
            isSelected
              ? 'border-sky-200 bg-sky-300 text-slate-950 shadow-[0_0_14px_rgba(56,189,248,0.75)]'
              : 'border-white/25 bg-white/8 text-sky-200 opacity-80 group-hover:border-sky-200/70 group-hover:bg-sky-400/25 group-hover:opacity-100'
          }`}
          aria-hidden="true"
        >
          {isSelected ? <Check className="h-3.5 w-3.5 stroke-[2.8]" /> : <Plus className="h-3.5 w-3.5" />}
        </span>
      </span>
    </button>
  );
}

/**
 * Zigzag side-by-side alternating row container:
 * - side="right": Liquid Glass card on LEFT, 3D visual mockup overlapping RIGHT
 * - side="left":  3D visual mockup overlapping LEFT, Liquid Glass card on RIGHT
 * Active side-by-side starting right at `sm:` (640px+) so desktop, laptop, tablet,
 * and split-screen viewports always render side-by-side in an unmistakable zigzag.
 */
function ZigzagRow({
  id,
  visualSide,
  visual,
  children,
  tint,
}: {
  id: string;
  visualSide: 'left' | 'right';
  visual: React.ReactNode;
  children: React.ReactNode;
  tint?: string;
}) {
  const isVisualRight = visualSide === 'right';

  return (
    <article
      id={id}
      className={`scroll-reveal-card relative flex flex-col sm:items-center ${
        isVisualRight ? 'sm:flex-row' : 'sm:flex-row-reverse'
      }`}
    >
      {/* Mobile alternating floating mockup peeking over top-right (odd) or top-left (even) */}
      <div
        className={`relative z-20 -mb-7 flex sm:hidden ${
          isVisualRight ? 'justify-end pr-1' : 'justify-start pl-1'
        }`}
      >
        <div className="origin-bottom scale-[0.76]">{visual}</div>
      </div>

      {/* Liquid Glass Price Frame */}
      <LiquidGlass
        radius={28}
        bezel={28}
        refraction={44}
        dispersion={0.055}
        blur={6}
        saturation={185}
        tint={tint ?? 'rgba(14, 22, 58, 0.34)'}
        className={`relative z-10 w-full flex-1 ${
          isVisualRight
            ? 'mr-2 sm:mr-0 sm:w-[77%] md:w-[78%]'
            : 'ml-2 sm:ml-0 sm:w-[77%] md:w-[78%]'
        }`}
        contentClassName={`px-5 py-6 sm:py-6 md:px-7 md:py-7 ${
          isVisualRight
            ? 'pt-9 sm:pt-6 sm:pr-14 md:pr-20 lg:pr-24'
            : 'pt-9 sm:pt-6 sm:pl-14 md:pl-20 lg:pl-24'
        }`}
      >
        {children}
      </LiquidGlass>

      {/* Desktop / Tablet / Split-Screen Side-by-Side Overlapping Visual */}
      <div
        className={`relative z-20 hidden shrink-0 sm:flex sm:items-center sm:justify-center ${
          isVisualRight
            ? 'sm:-ml-12 sm:w-[215px] md:-ml-16 md:w-[255px] lg:-ml-20 lg:w-[295px]'
            : 'sm:-mr-12 sm:w-[215px] md:-mr-16 md:w-[255px] lg:-mr-20 lg:w-[295px]'
        }`}
      >
        <div className="origin-center transition-transform duration-300 sm:scale-[0.74] md:scale-[0.86] lg:scale-100">
          {visual}
        </div>
      </div>
    </article>
  );
}

export function PriceListSection({
  activeFilter,
  selectedItemIds,
  onSelectPriceItem,
}: PriceListSectionProps) {
  const show = (id: CategoryId) => activeFilter === 'all' || activeFilter === id;

  const desainLeft = DESAIN_ITEMS.filter((i) => i.column === 'left');
  const desainRight = DESAIN_ITEMS.filter((i) => i.column === 'right');

  const undanganLeft = UNDANGAN_ITEMS.filter((i) => i.column === 'left');
  const undanganRight = UNDANGAN_ITEMS.filter((i) => i.column === 'right');

  const mlbbLeft = MLBB_ITEMS.filter((i) => i.column === 'left');
  const mlbbRight = MLBB_ITEMS.filter((i) => i.column === 'right');

  return (
    <section aria-label="Daftar harga jasa joki" className="space-y-9 sm:space-y-12">
      {/* 1. DESAIN & POLIGRAFI: Glass Card LEFT | Posters RIGHT */}
      {show('desain') && (
        <ZigzagRow
          id="card-desain"
          visualSide="right"
          visual={<DesainPosterFan />}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="category-heading text-xl uppercase tracking-wide sm:text-2xl lg:text-[1.65rem]">
              DESAIN &amp; POLIGRAFI
            </h2>
            <span className="rounded-full border border-white/20 bg-white/8 px-2.5 py-0.5 text-[11px] font-medium text-sky-100/90 backdrop-blur-xs">
              Klik item untuk hitung
            </span>
          </div>

          <div className="grid grid-cols-1 gap-1 lg:grid-cols-2 lg:gap-0">
            <div className="space-y-1 lg:pr-4">
              {desainLeft.map((item) => (
                <PriceRowButton
                  key={item.id}
                  item={item}
                  compact
                  isSelected={selectedItemIds.has(item.id)}
                  onSelect={onSelectPriceItem}
                />
              ))}
            </div>
            <div className="space-y-1 border-t border-white/12 pt-1 lg:border-l lg:border-t-0 lg:border-white/20 lg:pl-4 lg:pt-0">
              {desainRight.map((item) => (
                <PriceRowButton
                  key={item.id}
                  item={item}
                  compact
                  isSelected={selectedItemIds.has(item.id)}
                  onSelect={onSelectPriceItem}
                />
              ))}
            </div>
          </div>
        </ZigzagRow>
      )}

      {/* 2. INFOGRAFIS & FEED: Product Cards LEFT | Glass Card RIGHT */}
      {show('infografis') && (
        <ZigzagRow
          id="card-infografis"
          visualSide="left"
          visual={<InfografisProductFan />}
          tint="rgba(16, 20, 62, 0.36)"
        >
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h2 className="category-heading text-xl uppercase tracking-wide sm:text-2xl lg:text-[1.65rem]">
              INFOGRAFIS &amp; FEED
            </h2>
            <div className="flex items-center gap-1.5" aria-label="Cocok untuk Instagram, Shopee, Tokopedia">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-[10px] font-extrabold text-white shadow-[0_0_12px_rgba(236,72,153,0.55)]">
                IG
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-orange-600 to-orange-400 text-[10px] font-extrabold text-white shadow-[0_0_12px_rgba(249,115,22,0.5)]">
                SP
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-600 to-lime-500 text-[10px] font-extrabold text-white shadow-[0_0_12px_rgba(16,185,129,0.5)]">
                TP
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 items-center gap-3.5 lg:grid-cols-[1fr_auto_auto]">
            <div className="space-y-1">
              {INFOGRAFIS_ITEMS.map((item) => (
                <PriceRowButton
                  key={item.id}
                  item={item}
                  compact
                  isSelected={selectedItemIds.has(item.id)}
                  onSelect={onSelectPriceItem}
                />
              ))}
            </div>

            <div className="hidden select-none px-1 text-center font-['Montserrat'] text-2xl font-bold text-sky-300 lg:block">
              +
            </div>

            <ul className="space-y-1.5 border-t border-white/15 pt-3 text-xs text-sky-100/90 sm:text-sm lg:border-t-0 lg:pt-0">
              {INFOGRAFIS_PERKS.map((perk) => (
                <li key={perk.highlight} className="flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
                  <span>
                    {perk.label}{' '}
                    <strong className="font-bold text-sky-200">{perk.highlight}</strong>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </ZigzagRow>
      )}

      {/* 3. PRESENTASI & PPT: Glass Card LEFT | Tilted Slides RIGHT */}
      {show('presentasi') && (
        <ZigzagRow
          id="card-presentasi"
          visualSide="right"
          visual={<PresentasiSlideFan />}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="category-heading text-xl uppercase tracking-wide sm:text-2xl lg:text-[1.65rem]">
              PRESENTASI &amp; PPT
            </h2>
            <span className="rounded-full border border-emerald-300/35 bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
              Free Transisi Morph &amp; Editable
            </span>
          </div>

          <div className="max-w-lg space-y-1">
            {PRESENTASI_ITEMS.map((item) => (
              <PriceRowButton
                key={item.id}
                item={item}
                isSelected={selectedItemIds.has(item.id)}
                onSelect={onSelectPriceItem}
              />
            ))}
          </div>
        </ZigzagRow>
      )}

      {/* 4. LANDING PAGE & WEB: Laptop Mockup LEFT | Glass Card RIGHT */}
      {show('landing-page') && (
        <ZigzagRow
          id="card-landing-page"
          visualSide="left"
          visual={<LandingLaptopMockup />}
          tint="rgba(12, 23, 62, 0.36)"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="category-heading text-xl uppercase tracking-wide sm:text-2xl lg:text-[1.65rem]">
              LANDING PAGE &amp; WEB
            </h2>
            <span className="rounded-full border border-sky-300/35 bg-sky-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-200">
              Responsive HP &amp; Desktop
            </span>
          </div>

          <div className="max-w-lg space-y-1">
            {LANDING_PAGE_ITEMS.map((item) => (
              <PriceRowButton
                key={item.id}
                item={item}
                isSelected={selectedItemIds.has(item.id)}
                onSelect={onSelectPriceItem}
              />
            ))}
          </div>
        </ZigzagRow>
      )}

      {/* 5. UNDANGAN DIGITAL: Glass Card LEFT | Smartphone Mockups RIGHT */}
      {show('undangan-digital') && (
        <ZigzagRow
          id="card-undangan-digital"
          visualSide="right"
          visual={<UndanganPhoneFan />}
          tint="rgba(22, 18, 60, 0.36)"
        >
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <h2 className="category-heading text-xl uppercase tracking-wide sm:text-2xl lg:text-[1.65rem]">
              UNDANGAN DIGITAL
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-pink-300/40 bg-pink-400/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-pink-200">
              <Heart className="h-3 w-3" aria-hidden="true" />
              WEB &amp; VIDEO
            </span>
            <span className="rounded-full border border-amber-200/35 bg-amber-400/12 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
              Free Nama Tamu Unlimited
            </span>
          </div>

          <div className="grid grid-cols-1 gap-1 lg:grid-cols-2 lg:gap-0">
            <div className="space-y-1 lg:pr-4">
              {undanganLeft.map((item) => (
                <PriceRowButton
                  key={item.id}
                  item={item}
                  compact
                  isSelected={selectedItemIds.has(item.id)}
                  onSelect={onSelectPriceItem}
                />
              ))}
            </div>
            <div className="space-y-1 border-t border-white/12 pt-1 lg:border-l lg:border-t-0 lg:border-white/20 lg:pl-4 lg:pt-0">
              {undanganRight.map((item) => (
                <PriceRowButton
                  key={item.id}
                  item={item}
                  compact
                  isSelected={selectedItemIds.has(item.id)}
                  onSelect={onSelectPriceItem}
                />
              ))}
              <p className="px-2.5 pt-1.5 text-[11px] leading-relaxed text-sky-100/75">
                Cocok untuk pernikahan, khitan, wisuda, dan ultah. Lengkap dengan countdown, RSVP, maps, dan amplop digital.
              </p>
            </div>
          </div>
        </ZigzagRow>
      )}

      {/* 6. JOKI GAME MLBB: MLBB Rank Cards LEFT | Glass Card RIGHT */}
      {show('mlbb') && (
        <ZigzagRow
          id="card-mlbb"
          visualSide="left"
          visual={<MlbbEsportsFan />}
          tint="rgba(16, 19, 58, 0.38)"
        >
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <h2 className="category-heading text-xl uppercase tracking-wide sm:text-2xl lg:text-[1.65rem]">
              JOKI GAME MLBB
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/45 bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.28)]">
              <Swords className="h-3 w-3" aria-hidden="true" />
              RANKED &amp; MABAR
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              100% Manual
            </span>
          </div>

          <div className="grid grid-cols-1 gap-1 lg:grid-cols-2 lg:gap-0">
            <div className="space-y-1 lg:pr-4">
              {mlbbLeft.map((item) => (
                <PriceRowButton
                  key={item.id}
                  item={item}
                  compact
                  isSelected={selectedItemIds.has(item.id)}
                  onSelect={onSelectPriceItem}
                />
              ))}
            </div>
            <div className="space-y-1 border-t border-white/12 pt-1 lg:border-l lg:border-t-0 lg:border-white/20 lg:pl-4 lg:pt-0">
              {mlbbRight.map((item) => (
                <PriceRowButton
                  key={item.id}
                  item={item}
                  compact
                  isSelected={selectedItemIds.has(item.id)}
                  onSelect={onSelectPriceItem}
                />
              ))}
              <p className="px-2.5 pt-1.5 text-[11px] leading-relaxed text-sky-100/75">
                Login aman (Moonton / Google / VK), privasi akun terjaga &amp; bebas cheat.
              </p>
            </div>
          </div>
        </ZigzagRow>
      )}
    </section>
  );
}
