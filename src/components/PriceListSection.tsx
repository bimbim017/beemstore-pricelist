import { Check } from 'lucide-react';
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

/**
 * Clean editorial price row without noisy "+" circles on every line.
 * Unselected rows read like a classic studio price sheet; tapping toggles an active highlight + check.
 */
function PriceRow({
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
      aria-pressed={isSelected}
      className={`group flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
        isSelected
          ? 'bg-sky-400/18 ring-1 ring-sky-300/55'
          : 'hover:bg-white/[0.06] active:bg-sky-400/15'
      }`}
    >
      <span className="flex min-w-0 items-center gap-2">
        {isSelected && (
          <Check className="h-3.5 w-3.5 shrink-0 stroke-[2.8] text-sky-300" aria-hidden="true" />
        )}
        <span
          className={`text-[14px] leading-snug transition-colors sm:text-[15px] ${
            isSelected ? 'font-semibold text-white' : 'text-slate-200/90 group-hover:text-white'
          }`}
        >
          {item.name}
        </span>
      </span>

      <span className="shrink-0 whitespace-nowrap text-right tabular-nums">
        <span className="font-['Montserrat'] text-[14px] font-extrabold tracking-tight text-sky-300 sm:text-[15.5px]">
          {formatIDR(item.price)}
        </span>
        {item.unit && (
          <span className="ml-1.5 text-[11.5px] font-normal text-slate-300/70">
            {item.unit}
          </span>
        )}
      </span>
    </button>
  );
}

export function PriceListSection({
  activeFilter,
  selectedItemIds,
  onSelectPriceItem,
}: PriceListSectionProps) {
  const show = (id: CategoryId) => activeFilter === 'all' || activeFilter === id;
  const isSingle = activeFilter !== 'all';

  const desainLeft = DESAIN_ITEMS.filter((i) => i.column === 'left');
  const desainRight = DESAIN_ITEMS.filter((i) => i.column === 'right');

  const mlbbLeft = MLBB_ITEMS.filter((i) => i.column === 'left');
  const mlbbRight = MLBB_ITEMS.filter((i) => i.column === 'right');

  return (
    <section
      aria-label="Daftar harga layanan beemStore"
      className={
        isSingle
          ? 'mx-auto max-w-2xl'
          : 'grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2'
      }
    >
      {/* 1. DESAIN & POLIGRAFI (Full-width 2-column anchor card matching the reference opening card) */}
      {show('desain') && (
        <article
          id="card-desain"
          className={`scroll-reveal-card scroll-mt-24 ${isSingle ? '' : 'md:col-span-2'}`}
        >
          <LiquidGlass
            radius={24}
            bezel={22}
            refraction={34}
            dispersion={0}
            blur={8}
            saturation={165}
            tint="rgba(10, 18, 50, 0.48)"
            contentClassName="p-5 sm:p-7"
          >
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-3">
              <h2 className="category-heading text-xl uppercase tracking-wide sm:text-2xl">
                DESAIN &amp; POLIGRAFI
              </h2>
              <span className="text-xs text-slate-300/70">
                File high-res siap cetak &amp; post
              </span>
            </div>

            <div className="grid grid-cols-1 gap-0.5 md:grid-cols-2 md:gap-0">
              <div className="space-y-0.5 md:pr-6">
                {desainLeft.map((item) => (
                  <PriceRow
                    key={item.id}
                    item={item}
                    isSelected={selectedItemIds.has(item.id)}
                    onSelect={onSelectPriceItem}
                  />
                ))}
              </div>
              <div className="space-y-0.5 border-t border-white/10 pt-1 md:border-l md:border-t-0 md:border-white/15 md:pl-6 md:pt-0">
                {desainRight.map((item) => (
                  <PriceRow
                    key={item.id}
                    item={item}
                    isSelected={selectedItemIds.has(item.id)}
                    onSelect={onSelectPriceItem}
                  />
                ))}
              </div>
            </div>
          </LiquidGlass>
        </article>
      )}

      {/* 2. INFOGRAFIS & FEED */}
      {show('infografis') && (
        <article id="card-infografis" className="scroll-reveal-card flex h-full scroll-mt-24">
          <LiquidGlass
            radius={24}
            bezel={22}
            refraction={34}
            dispersion={0}
            blur={8}
            saturation={165}
            tint="rgba(10, 18, 50, 0.48)"
            className="flex h-full w-full flex-col"
            contentClassName="flex h-full flex-col justify-between p-5 sm:p-6"
          >
            <div>
              <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                <h2 className="category-heading text-xl uppercase tracking-wide sm:text-2xl">
                  INFOGRAFIS &amp; FEED
                </h2>
                <div className="flex items-center gap-1" aria-label="Instagram, Shopee, Tokopedia">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/12 text-[9px] font-bold text-sky-200">
                    IG
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/12 text-[9px] font-bold text-sky-200">
                    SP
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/12 text-[9px] font-bold text-sky-200">
                    TP
                  </span>
                </div>
              </div>

              <div className="space-y-0.5">
                {INFOGRAFIS_ITEMS.map((item) => (
                  <PriceRow
                    key={item.id}
                    item={item}
                    isSelected={selectedItemIds.has(item.id)}
                    onSelect={onSelectPriceItem}
                  />
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3 border-t border-white/10 pt-3.5 text-xs text-slate-300/85">
              <span className="font-['Montserrat'] text-lg font-bold text-sky-300">+</span>
              <p className="leading-relaxed">
                Sudah termasuk{' '}
                {INFOGRAFIS_PERKS.map((p, idx) => (
                  <span key={p.highlight}>
                    {idx > 0 ? ', ' : ''}
                    {p.label.toLowerCase()} <span className="text-white">{p.highlight}</span>
                  </span>
                ))}
                .
              </p>
            </div>
          </LiquidGlass>
        </article>
      )}

      {/* 3. PRESENTASI & PPT */}
      {show('presentasi') && (
        <article id="card-presentasi" className="scroll-reveal-card flex h-full scroll-mt-24">
          <LiquidGlass
            radius={24}
            bezel={22}
            refraction={34}
            dispersion={0}
            blur={8}
            saturation={165}
            tint="rgba(10, 18, 50, 0.48)"
            className="flex h-full w-full flex-col"
            contentClassName="flex h-full flex-col justify-between p-5 sm:p-6"
          >
            <div>
              <div className="mb-4 border-b border-white/10 pb-3">
                <h2 className="category-heading text-xl uppercase tracking-wide sm:text-2xl">
                  PRESENTASI &amp; PPT
                </h2>
              </div>

              <div className="space-y-0.5">
                {PRESENTASI_ITEMS.map((item) => (
                  <PriceRow
                    key={item.id}
                    item={item}
                    isSelected={selectedItemIds.has(item.id)}
                    onSelect={onSelectPriceItem}
                  />
                ))}
              </div>
            </div>

            <p className="mt-4 border-t border-white/10 pt-3.5 text-xs leading-relaxed text-slate-300/80">
              File editable (.pptx / Canva), free transisi Morph untuk tugas kuliah, seminar, atau pitch deck.
            </p>
          </LiquidGlass>
        </article>
      )}

      {/* 4. LANDING PAGE & WEB */}
      {show('landing-page') && (
        <article id="card-landing-page" className="scroll-reveal-card flex h-full scroll-mt-24">
          <LiquidGlass
            radius={24}
            bezel={22}
            refraction={34}
            dispersion={0}
            blur={8}
            saturation={165}
            tint="rgba(10, 18, 50, 0.48)"
            className="flex h-full w-full flex-col"
            contentClassName="flex h-full flex-col justify-between p-5 sm:p-6"
          >
            <div>
              <div className="mb-4 border-b border-white/10 pb-3">
                <h2 className="category-heading text-xl uppercase tracking-wide sm:text-2xl">
                  LANDING PAGE &amp; WEB
                </h2>
              </div>

              <div className="space-y-0.5">
                {LANDING_PAGE_ITEMS.map((item) => (
                  <PriceRow
                    key={item.id}
                    item={item}
                    isSelected={selectedItemIds.has(item.id)}
                    onSelect={onSelectPriceItem}
                  />
                ))}
              </div>
            </div>

            <p className="mt-4 border-t border-white/10 pt-3.5 text-xs leading-relaxed text-slate-300/80">
              Responsif di HP dan desktop, bisa bantu deploy sampai online.
            </p>
          </LiquidGlass>
        </article>
      )}

      {/* 5. UNDANGAN DIGITAL */}
      {show('undangan-digital') && (
        <article id="card-undangan-digital" className="scroll-reveal-card flex h-full scroll-mt-24">
          <LiquidGlass
            radius={24}
            bezel={22}
            refraction={34}
            dispersion={0}
            blur={8}
            saturation={165}
            tint="rgba(10, 18, 50, 0.48)"
            className="flex h-full w-full flex-col"
            contentClassName="flex h-full flex-col justify-between p-5 sm:p-6"
          >
            <div>
              <div className="mb-4 border-b border-white/10 pb-3">
                <h2 className="category-heading text-xl uppercase tracking-wide sm:text-2xl">
                  UNDANGAN DIGITAL
                </h2>
              </div>

              <div className="space-y-0.5">
                {UNDANGAN_ITEMS.map((item) => (
                  <PriceRow
                    key={item.id}
                    item={item}
                    isSelected={selectedItemIds.has(item.id)}
                    onSelect={onSelectPriceItem}
                  />
                ))}
              </div>
            </div>

            <p className="mt-4 border-t border-white/10 pt-3.5 text-xs leading-relaxed text-slate-300/80">
              Nikah, khitan, wisuda, atau ultah. Gratis nama tamu unlimited, RSVP, maps, dan amplop digital.
            </p>
          </LiquidGlass>
        </article>
      )}

      {/* 6. JOKI GAME MLBB (Full-width 2-column closing anchor card) */}
      {show('mlbb') && (
        <article
          id="card-mlbb"
          className={`scroll-reveal-card scroll-mt-24 ${isSingle ? '' : 'md:col-span-2'}`}
        >
          <LiquidGlass
            radius={24}
            bezel={22}
            refraction={34}
            dispersion={0}
            blur={8}
            saturation={165}
            tint="rgba(10, 18, 50, 0.52)"
            contentClassName="p-5 sm:p-7"
          >
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-3">
              <h2 className="category-heading text-xl uppercase tracking-wide sm:text-2xl">
                JOKI GAME MLBB
              </h2>
              <span className="text-xs text-slate-300/75">
                Main manual oleh worker, login aman, tanpa cheat
              </span>
            </div>

            <div className="grid grid-cols-1 gap-0.5 md:grid-cols-2 md:gap-0">
              <div className="space-y-0.5 md:pr-6">
                {mlbbLeft.map((item) => (
                  <PriceRow
                    key={item.id}
                    item={item}
                    isSelected={selectedItemIds.has(item.id)}
                    onSelect={onSelectPriceItem}
                  />
                ))}
              </div>
              <div className="space-y-0.5 border-t border-white/10 pt-1 md:border-l md:border-t-0 md:border-white/15 md:pl-6 md:pt-0">
                {mlbbRight.map((item) => (
                  <PriceRow
                    key={item.id}
                    item={item}
                    isSelected={selectedItemIds.has(item.id)}
                    onSelect={onSelectPriceItem}
                  />
                ))}
              </div>
            </div>
          </LiquidGlass>
        </article>
      )}
    </section>
  );
}
