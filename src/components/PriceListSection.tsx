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
          ? 'bg-blue-50 ring-1 ring-blue-500/45'
          : 'hover:bg-slate-900/[0.04] active:bg-blue-50/80'
      }`}
    >
      <span className="flex min-w-0 items-center gap-2">
        {isSelected && (
          <Check className="h-3.5 w-3.5 shrink-0 stroke-[2.8] text-blue-600" aria-hidden="true" />
        )}
        <span
          className={`text-[14px] leading-snug transition-colors sm:text-[15px] ${
            isSelected ? 'font-semibold text-slate-950' : 'text-slate-700 group-hover:text-slate-950'
          }`}
        >
          {item.name}
        </span>
      </span>

      <span className="shrink-0 whitespace-nowrap text-right tabular-nums">
        <span className="font-['Montserrat'] text-[14px] font-extrabold tracking-tight text-blue-600 sm:text-[15.5px]">
          {formatIDR(item.price)}
        </span>
        {item.unit && (
          <span className="ml-1.5 text-[11.5px] font-normal text-slate-500">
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

  const cardTint = 'rgba(248, 250, 252, 0.88)';

  return (
    <section
      aria-label="Daftar harga layanan beemStore"
      className={
        isSingle
          ? 'mx-auto max-w-2xl'
          : 'grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2'
      }
    >
      {/* 1. DESAIN & POLIGRAFI */}
      {show('desain') && (
        <article
          id="card-desain"
          className={`scroll-mt-24 ${isSingle ? '' : 'md:col-span-2'}`}
        >
          <LiquidGlass
            radius={24}
            bezel={20}
            refraction={24}
            dispersion={0}
            blur={10}
            saturation={140}
            tint={cardTint}
            contentClassName="p-5 sm:p-7"
          >
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3">
              <h2 className="category-heading text-xl uppercase tracking-wide sm:text-2xl">
                DESAIN &amp; POLIGRAFI
              </h2>
              <span className="text-xs text-slate-500">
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
              <div className="space-y-0.5 border-t border-slate-200 pt-1 md:border-l md:border-t-0 md:pl-6 md:pt-0">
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
        <article id="card-infografis" className="flex h-full scroll-mt-24">
          <LiquidGlass
            radius={24}
            bezel={20}
            refraction={24}
            dispersion={0}
            blur={10}
            saturation={140}
            tint={cardTint}
            className="flex h-full w-full flex-col"
            contentClassName="flex h-full flex-col justify-between p-5 sm:p-6"
          >
            <div>
              <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
                <h2 className="category-heading text-xl uppercase tracking-wide sm:text-2xl">
                  INFOGRAFIS &amp; FEED
                </h2>
                <div className="flex items-center gap-1" aria-label="Instagram, Shopee, Tokopedia">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200/80 text-[9px] font-bold text-slate-700">
                    IG
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200/80 text-[9px] font-bold text-slate-700">
                    SP
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200/80 text-[9px] font-bold text-slate-700">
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

            <div className="mt-4 flex items-center gap-3 border-t border-slate-200 pt-3.5 text-xs text-slate-600">
              <span className="font-['Montserrat'] text-lg font-bold text-blue-600">+</span>
              <p className="leading-relaxed">
                Sudah termasuk{' '}
                {INFOGRAFIS_PERKS.map((p, idx) => (
                  <span key={p.highlight}>
                    {idx > 0 ? ', ' : ''}
                    {p.label.toLowerCase()} <span className="font-semibold text-slate-900">{p.highlight}</span>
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
        <article id="card-presentasi" className="flex h-full scroll-mt-24">
          <LiquidGlass
            radius={24}
            bezel={20}
            refraction={24}
            dispersion={0}
            blur={10}
            saturation={140}
            tint={cardTint}
            className="flex h-full w-full flex-col"
            contentClassName="flex h-full flex-col justify-between p-5 sm:p-6"
          >
            <div>
              <div className="mb-4 border-b border-slate-200 pb-3">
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

            <p className="mt-4 border-t border-slate-200 pt-3.5 text-xs leading-relaxed text-slate-600">
              File editable (.pptx / Canva), free transisi Morph untuk tugas kuliah, seminar, atau pitch deck.
            </p>
          </LiquidGlass>
        </article>
      )}

      {/* 4. LANDING PAGE & WEB */}
      {show('landing-page') && (
        <article id="card-landing-page" className="flex h-full scroll-mt-24">
          <LiquidGlass
            radius={24}
            bezel={20}
            refraction={24}
            dispersion={0}
            blur={10}
            saturation={140}
            tint={cardTint}
            className="flex h-full w-full flex-col"
            contentClassName="flex h-full flex-col justify-between p-5 sm:p-6"
          >
            <div>
              <div className="mb-4 border-b border-slate-200 pb-3">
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

            <p className="mt-4 border-t border-slate-200 pt-3.5 text-xs leading-relaxed text-slate-600">
              Responsif di HP dan desktop, bisa bantu deploy sampai online.
            </p>
          </LiquidGlass>
        </article>
      )}

      {/* 5. UNDANGAN DIGITAL */}
      {show('undangan-digital') && (
        <article id="card-undangan-digital" className="flex h-full scroll-mt-24">
          <LiquidGlass
            radius={24}
            bezel={20}
            refraction={24}
            dispersion={0}
            blur={10}
            saturation={140}
            tint={cardTint}
            className="flex h-full w-full flex-col"
            contentClassName="flex h-full flex-col justify-between p-5 sm:p-6"
          >
            <div>
              <div className="mb-4 border-b border-slate-200 pb-3">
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

            <p className="mt-4 border-t border-slate-200 pt-3.5 text-xs leading-relaxed text-slate-600">
              Nikah, khitan, wisuda, atau ultah. Gratis nama tamu unlimited, RSVP, maps, dan amplop digital.
            </p>
          </LiquidGlass>
        </article>
      )}

      {/* 6. JOKI GAME MLBB */}
      {show('mlbb') && (
        <article
          id="card-mlbb"
          className={`scroll-mt-24 ${isSingle ? '' : 'md:col-span-2'}`}
        >
          <LiquidGlass
            radius={24}
            bezel={20}
            refraction={24}
            dispersion={0}
            blur={10}
            saturation={140}
            tint={cardTint}
            contentClassName="p-5 sm:p-7"
          >
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-3">
              <h2 className="category-heading text-xl uppercase tracking-wide sm:text-2xl">
                JOKI GAME MLBB
              </h2>
              <span className="text-xs text-slate-500">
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
              <div className="space-y-0.5 border-t border-slate-200 pt-1 md:border-l md:border-t-0 md:pl-6 md:pt-0">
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
