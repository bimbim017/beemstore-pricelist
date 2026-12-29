import {
  Check,
  Heart,
  Layers,
  Layout,
  Palette,
  Plus,
  Presentation,
  ShieldCheck,
  Sparkles,
  Swords,
} from 'lucide-react';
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
}: {
  item: PriceItem;
  isSelected: boolean;
  onSelect: (item: PriceItem) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className={`group flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition-colors ${
        isSelected
          ? 'bg-sky-300/20 ring-1 ring-sky-200/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.32)]'
          : 'hover:bg-white/9 active:bg-sky-400/18'
      }`}
      aria-pressed={isSelected}
    >
      <span className="text-[13.5px] font-medium leading-snug text-slate-100/95 transition-colors group-hover:text-white sm:text-[14.5px]">
        {item.name}
      </span>

      <span className="flex shrink-0 items-center gap-2 whitespace-nowrap">
        <span className="text-right">
          <span className="font-['Montserrat'] text-[13.5px] font-extrabold tracking-tight text-sky-300 sm:text-[14.5px]">
            {formatIDR(item.price)}
          </span>
          {item.unit && (
            <span className="ml-1 text-[11px] font-normal text-sky-100/70">
              {item.unit}
            </span>
          )}
        </span>
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all ${
            isSelected
              ? 'border-sky-200 bg-sky-300 text-slate-950 shadow-[0_0_12px_rgba(56,189,248,0.7)]'
              : 'border-white/25 bg-white/8 text-sky-200 group-hover:border-sky-200/70 group-hover:bg-sky-400/25'
          }`}
          aria-hidden="true"
        >
          {isSelected ? (
            <Check className="h-3.5 w-3.5 stroke-[2.8]" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
        </span>
      </span>
    </button>
  );
}

function ServiceCard({
  id,
  icon: Icon,
  iconClass,
  title,
  badges,
  items,
  footer,
  tint,
  selectedItemIds,
  onSelectPriceItem,
}: {
  id: string;
  icon: typeof Palette;
  iconClass: string;
  title: string;
  badges?: React.ReactNode;
  items: PriceItem[];
  footer?: React.ReactNode;
  tint?: string;
  selectedItemIds: Set<string>;
  onSelectPriceItem: (item: PriceItem) => void;
}) {
  return (
    <article id={id} className="scroll-reveal-card flex h-full scroll-mt-24">
      <LiquidGlass
        radius={24}
        bezel={22}
        refraction={36}
        dispersion={0}
        blur={8}
        saturation={170}
        tint={tint ?? 'rgba(13, 21, 56, 0.44)'}
        className="flex h-full w-full flex-col"
        contentClassName="flex h-full flex-col justify-between p-4 sm:p-6"
      >
        <div>
          {/* Card Header */}
          <div className="mb-3.5 flex items-start justify-between gap-2 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${iconClass}`}
                aria-hidden="true"
              >
                <Icon className="h-4 w-4" />
              </span>
              <h2 className="category-heading text-lg uppercase leading-tight tracking-wide sm:text-xl">
                {title}
              </h2>
            </div>
            {badges && <div className="flex shrink-0 flex-wrap items-center gap-1.5">{badges}</div>}
          </div>

          {/* Clean Single-Column Price Rows */}
          <div className="space-y-1">
            {items.map((item) => (
              <PriceRowButton
                key={item.id}
                item={item}
                isSelected={selectedItemIds.has(item.id)}
                onSelect={onSelectPriceItem}
              />
            ))}
          </div>
        </div>

        {/* Optional Footer Note / Perks */}
        {footer && <div className="mt-3.5 border-t border-white/10 pt-3">{footer}</div>}
      </LiquidGlass>
    </article>
  );
}

export function PriceListSection({
  activeFilter,
  selectedItemIds,
  onSelectPriceItem,
}: PriceListSectionProps) {
  const show = (id: CategoryId) => activeFilter === 'all' || activeFilter === id;
  const isSingle = activeFilter !== 'all';

  return (
    <section
      aria-label="Daftar harga jasa joki"
      className={
        isSingle
          ? 'mx-auto max-w-xl'
          : 'grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:gap-6'
      }
    >
      {/* 1. DESAIN & POLIGRAFI */}
      {show('desain') && (
        <ServiceCard
          id="card-desain"
          icon={Palette}
          iconClass="border-sky-300/35 bg-sky-400/15 text-sky-200"
          title="DESAIN & POLIGRAFI"
          badges={
            <span className="rounded-full border border-white/20 bg-white/8 px-2 py-0.5 text-[10.5px] font-medium text-sky-100/85">
              High-Res
            </span>
          }
          items={DESAIN_ITEMS}
          footer={
            <p className="text-[11.5px] leading-relaxed text-sky-100/75">
              Hasil tajam siap cetak maupun upload media sosial, sudah termasuk revisi ringan.
            </p>
          }
          selectedItemIds={selectedItemIds}
          onSelectPriceItem={onSelectPriceItem}
        />
      )}

      {/* 2. INFOGRAFIS & FEED */}
      {show('infografis') && (
        <ServiceCard
          id="card-infografis"
          icon={Layers}
          iconClass="border-indigo-300/35 bg-indigo-400/18 text-indigo-200"
          title="INFOGRAFIS & FEED"
          tint="rgba(16, 20, 62, 0.44)"
          badges={
            <div className="flex items-center gap-1" aria-label="Cocok untuk Instagram, Shopee, Tokopedia">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-[9px] font-extrabold text-white">
                IG
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-tr from-orange-600 to-orange-400 text-[9px] font-extrabold text-white">
                SP
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-600 to-lime-500 text-[9px] font-extrabold text-white">
                TP
              </span>
            </div>
          }
          items={INFOGRAFIS_ITEMS}
          footer={
            <div className="flex flex-wrap gap-1.5">
              {INFOGRAFIS_PERKS.map((perk) => (
                <span
                  key={perk.highlight}
                  className="inline-flex items-center gap-1 rounded-full border border-sky-300/20 bg-sky-400/10 px-2.5 py-1 text-[11px] text-sky-100/90"
                >
                  <Sparkles className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                  {perk.label} <strong className="text-sky-200">{perk.highlight}</strong>
                </span>
              ))}
            </div>
          }
          selectedItemIds={selectedItemIds}
          onSelectPriceItem={onSelectPriceItem}
        />
      )}

      {/* 3. PRESENTASI & PPT */}
      {show('presentasi') && (
        <ServiceCard
          id="card-presentasi"
          icon={Presentation}
          iconClass="border-emerald-300/35 bg-emerald-400/15 text-emerald-200"
          title="PRESENTASI & PPT"
          badges={
            <span className="rounded-full border border-emerald-300/35 bg-emerald-400/15 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-200">
              Free Morph
            </span>
          }
          items={PRESENTASI_ITEMS}
          footer={
            <p className="text-[11.5px] leading-relaxed text-sky-100/75">
              Cocok untuk tugas kuliah, seminar, dan pitch deck. File editable (.pptx / Canva) plus animasi rapi.
            </p>
          }
          selectedItemIds={selectedItemIds}
          onSelectPriceItem={onSelectPriceItem}
        />
      )}

      {/* 4. LANDING PAGE & WEB */}
      {show('landing-page') && (
        <ServiceCard
          id="card-landing-page"
          icon={Layout}
          iconClass="border-cyan-300/35 bg-cyan-400/15 text-cyan-200"
          title="LANDING PAGE & WEB"
          tint="rgba(12, 23, 62, 0.44)"
          badges={
            <span className="rounded-full border border-sky-300/35 bg-sky-400/15 px-2 py-0.5 text-[10.5px] font-semibold text-sky-200">
              Responsive
            </span>
          }
          items={LANDING_PAGE_ITEMS}
          footer={
            <p className="text-[11.5px] leading-relaxed text-sky-100/75">
              Tampilan modern, ringan di HP &amp; desktop, SEO dasar, dan siap online untuk bisnis atau portofolio.
            </p>
          }
          selectedItemIds={selectedItemIds}
          onSelectPriceItem={onSelectPriceItem}
        />
      )}

      {/* 5. UNDANGAN DIGITAL */}
      {show('undangan-digital') && (
        <ServiceCard
          id="card-undangan-digital"
          icon={Heart}
          iconClass="border-pink-300/35 bg-pink-400/15 text-pink-200"
          title="UNDANGAN DIGITAL"
          tint="rgba(22, 18, 60, 0.44)"
          badges={
            <span className="rounded-full border border-pink-300/40 bg-pink-400/15 px-2 py-0.5 text-[10.5px] font-bold text-pink-200">
              Free Nama Tamu
            </span>
          }
          items={UNDANGAN_ITEMS}
          footer={
            <p className="text-[11.5px] leading-relaxed text-sky-100/75">
              Untuk pernikahan, khitan, wisuda, dan ultah. Lengkap countdown, RSVP, maps, dan amplop digital.
            </p>
          }
          selectedItemIds={selectedItemIds}
          onSelectPriceItem={onSelectPriceItem}
        />
      )}

      {/* 6. JOKI GAME MLBB */}
      {show('mlbb') && (
        <ServiceCard
          id="card-mlbb"
          icon={Swords}
          iconClass="border-amber-300/40 bg-amber-400/15 text-amber-200"
          title="JOKI GAME MLBB"
          tint="rgba(16, 19, 58, 0.46)"
          badges={
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/40 bg-emerald-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-200">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              100% Manual
            </span>
          }
          items={MLBB_ITEMS}
          footer={
            <p className="text-[11.5px] leading-relaxed text-sky-100/75">
              Login aman (Moonton / Google / VK), dikerjakan worker asli tanpa cheat dan privasi akun terjaga.
            </p>
          }
          selectedItemIds={selectedItemIds}
          onSelectPriceItem={onSelectPriceItem}
        />
      )}
    </section>
  );
}
