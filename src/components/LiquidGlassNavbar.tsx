import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Calculator, Menu, MessageCircle, Sparkles, X } from 'lucide-react';
import { BRAND_CONFIG, buildWhatsAppUrl, type CategoryId } from '../data/services';
import { LiquidGlass } from './LiquidGlass';

interface LiquidGlassNavbarProps {
  activeFilter: CategoryId | 'all';
  onSelectFilter: (id: CategoryId | 'all') => void;
  cartCount: number;
}

const NAV_ITEMS: { id: CategoryId | 'all'; label: string; badge?: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'desain', label: 'Desain' },
  { id: 'infografis', label: 'Infografis' },
  { id: 'presentasi', label: 'PPT' },
  { id: 'landing-page', label: 'Web' },
  { id: 'undangan-digital', label: 'Undangan' },
  { id: 'mlbb', label: 'MLBB', badge: 'Hot' },
];

/**
 * Floating Liquid Glass Pill Navbar inspired by Vanssay's LiquidGlassNavbar:
 * - Refracting liquid glass capsule with prismatic rim & cursor shine
 * - Smooth sliding Liquid Glass Lens highlight pill behind active/hovered link
 * - Shrinks smoothly on scroll with subtle scroll progress bar
 * - Mobile glass sheet drawer
 */
export function LiquidGlassNavbar({
  activeFilter,
  onSelectFilter,
  cartCount,
}: LiquidGlassNavbarProps) {
  const [hoverIdx, setHoverIdx] = useState<number>(-1);
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  const listRef = useRef<HTMLUListElement>(null);
  const [lens, setLens] = useState({ x: 0, w: 0, ready: false });

  const activeIdx = NAV_ITEMS.findIndex((item) => item.id === activeFilter);
  const targetIdx = hoverIdx >= 0 ? hoverIdx : activeIdx >= 0 ? activeIdx : 0;

  useLayoutEffect(() => {
    const updateLens = () => {
      const items = listRef.current?.querySelectorAll<HTMLElement>('[data-nav-item]');
      const li = items?.[targetIdx];
      if (!li) return;
      setLens({ x: li.offsetLeft, w: li.offsetWidth, ready: true });
    };
    updateLens();
    window.addEventListener('resize', updateLens);
    return () => window.removeEventListener('resize', updateLens);
  }, [targetIdx]);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScrolled(y > 40);
        setScrollProgress(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const handleSelect = (id: CategoryId | 'all') => {
    onSelectFilter(id);
    setMobileOpen(false);
    if (id !== 'all') {
      requestAnimationFrame(() => {
        const el = document.getElementById(`card-${id}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const waQuickUrl = buildWhatsAppUrl(
    `Halo admin ${BRAND_CONFIG.brandName}! Saya mau konsultasi & order jasa joki.`
  );

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <nav
        aria-label="Navigasi utama"
        className={`mx-auto transition-[max-width] duration-300 ease-out ${
          scrolled ? 'max-w-[900px]' : 'max-w-[1020px]'
        }`}
      >
        <LiquidGlass
          radius={999}
          bezel={18}
          refraction={48}
          dispersion={0.05}
          blur={8}
          saturation={185}
          tint="rgba(11, 18, 48, 0.52)"
          className="overflow-visible"
          contentClassName={`relative flex items-center justify-between gap-2 px-3 sm:px-4 transition-[height] duration-300 ${
            scrolled ? 'h-[50px] sm:h-[54px]' : 'h-[52px] sm:h-[60px]'
          }`}
        >
          {/* Brand Pill */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleSelect('all');
            }}
            className="flex shrink-0 items-center gap-2.5 rounded-full px-1.5 py-1 text-sm font-extrabold tracking-wide text-white"
          >
            <span
              className="flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-sky-300 via-blue-500 to-indigo-600 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8),0_4px_14px_rgba(37,99,235,0.6)]"
              aria-hidden="true"
            >
              <Sparkles className="h-3.5 w-3.5 text-white" />
            </span>
            <span className="font-['Unbounded'] text-[11px] tracking-wide sm:text-xs">
              beemStore
            </span>
          </a>

          {/* Center Gliding Liquid Lens Links (Desktop >= 1024px) */}
          <ul
            ref={listRef}
            onPointerLeave={() => setHoverIdx(-1)}
            className="relative hidden items-center gap-0.5 lg:flex"
          >
            {NAV_ITEMS.map((item, idx) => {
              const isCurrent = activeFilter === item.id;
              return (
                <li
                  key={item.id}
                  data-nav-item
                  className="relative z-10"
                  onPointerEnter={() => setHoverIdx(idx)}
                >
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`flex h-[38px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
                      isCurrent || hoverIdx === idx
                        ? 'text-white'
                        : 'text-sky-100/75 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-1.5 py-0.5 text-[9px] font-extrabold uppercase leading-none text-slate-950">
                        {item.badge}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}

            {/* Gliding Liquid Lens Highlight vertically centered via inset-y-0 my-auto */}
            <li
              aria-hidden="true"
              className="liquid-nav-lens pointer-events-none absolute inset-y-0 left-0 z-0 my-auto h-[38px] rounded-full"
              style={{
                width: lens.w,
                transform: `translate3d(${lens.x}px, 0, 0)`,
                opacity: lens.ready ? 1 : 0,
              }}
            />
          </ul>

          {/* Right Actions */}
          <div className="flex shrink-0 items-center gap-1.5">
            <a
              href={waQuickUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-[38px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-sky-100/90 transition hover:bg-white/12 hover:text-white sm:inline-flex"
            >
              <MessageCircle className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
              Chat WA
            </a>

            <a
              href="#kalkulator"
              className="inline-flex h-[38px] items-center gap-1.5 rounded-full bg-gradient-to-b from-sky-400 to-blue-600 px-3.5 text-xs font-bold text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),0_6px_18px_rgba(37,99,235,0.55)] transition hover:brightness-110"
            >
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hitung</span>
              {cartCount > 0 && (
                <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-black text-blue-700">
                  {cartCount}
                </span>
              )}
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              className="flex h-[38px] w-[38px] items-center justify-center rounded-full text-sky-100 transition hover:bg-white/15 lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>

          {/* Subtle scroll progress hairline along bottom edge of capsule */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-7 right-7 h-[2px] origin-left rounded-full bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-400 opacity-75"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </LiquidGlass>

        {/* Mobile / Tablet Liquid Glass Sheet */}
        {mobileOpen && (
          <div className="mt-2.5 lg:hidden">
            <LiquidGlass
              radius={22}
              bezel={18}
              refraction={0}
              dispersion={0}
              blur={12}
              saturation={160}
              tint="rgba(9, 15, 44, 0.86)"
              contentClassName="p-2.5"
            >
              <ul className="grid grid-cols-2 gap-1.5">
                {NAV_ITEMS.map((item) => {
                  const isCurrent = activeFilter === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        aria-current={isCurrent ? 'page' : undefined}
                        className={`flex min-h-[44px] w-full items-center justify-between rounded-2xl px-3.5 text-sm font-semibold transition ${
                          isCurrent
                            ? 'bg-white/16 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)]'
                            : 'text-sky-100/85 hover:bg-white/10'
                        }`}
                      >
                        <span>{item.label}</span>
                        {item.badge && (
                          <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[9px] font-black text-slate-950">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </LiquidGlass>
          </div>
        )}
      </nav>
    </header>
  );
}
