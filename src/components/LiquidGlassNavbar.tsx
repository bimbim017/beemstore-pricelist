import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { type CategoryId } from '../data/services';
import { LiquidGlass } from './LiquidGlass';

interface LiquidGlassNavbarProps {
  activeFilter: CategoryId | 'all';
  onSelectFilter: (id: CategoryId | 'all') => void;
  cartCount: number;
}

const NAV_ITEMS: { id: CategoryId | 'all'; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'desain', label: 'Desain' },
  { id: 'infografis', label: 'Infografis' },
  { id: 'presentasi', label: 'PPT' },
  { id: 'landing-page', label: 'Web' },
  { id: 'undangan-digital', label: 'Undangan' },
  { id: 'mlbb', label: 'MLBB' },
];

export function LiquidGlassNavbar({
  activeFilter,
  onSelectFilter,
  cartCount,
}: LiquidGlassNavbarProps) {
  const [hoverIdx, setHoverIdx] = useState<number>(-1);
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);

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

  const handleSelect = (id: CategoryId | 'all') => {
    onSelectFilter(id);
    if (id !== 'all') {
      requestAnimationFrame(() => {
        const el = document.getElementById(`card-${id}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-50 px-3.5 pt-3 sm:px-5 sm:pt-4">
      <nav
        aria-label="Navigasi utama"
        className={`mx-auto transition-[max-width] duration-300 ease-out ${
          scrolled ? 'max-w-[840px]' : 'max-w-[960px]'
        }`}
      >
        <LiquidGlass
          radius={999}
          bezel={18}
          refraction={44}
          dispersion={0.04}
          blur={8}
          saturation={175}
          tint="rgba(7, 15, 44, 0.56)"
          className="overflow-visible"
          contentClassName={`relative flex items-center justify-between gap-2 px-4 transition-[height] duration-300 ${
            scrolled ? 'h-[48px] sm:h-[52px]' : 'h-[50px] sm:h-[56px]'
          }`}
        >
          {/* Clean Typographic Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleSelect('all');
            }}
            className="shrink-0 font-['Unbounded'] text-xs font-extrabold tracking-wide text-white sm:text-[13px]"
          >
            beem<span className="text-sky-300">Store</span>
          </a>

          {/* Desktop Center Gliding Liquid Lens Links */}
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
                    className={`flex h-[36px] items-center rounded-full px-3 text-xs font-medium transition-colors ${
                      isCurrent || hoverIdx === idx
                        ? 'text-white'
                        : 'text-slate-300/80 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}

            <li
              aria-hidden="true"
              className="liquid-nav-lens pointer-events-none absolute inset-y-0 left-0 z-0 my-auto h-[36px] rounded-full"
              style={{
                width: lens.w,
                transform: `translate3d(${lens.x}px, 0, 0)`,
                opacity: lens.ready ? 1 : 0,
              }}
            />
          </ul>

          {/* Single Clean Calculator / Order CTA */}
          <a
            href="#kalkulator"
            className="inline-flex h-[34px] shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-bold text-[#040a24] transition hover:bg-sky-100 sm:h-[36px] sm:px-4"
          >
            <span>Hitung Harga</span>
            {cartCount > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1554ff] px-1 text-[10px] font-extrabold text-white">
                {cartCount}
              </span>
            )}
          </a>

          {/* Subtle scroll progress hairline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-7 right-7 h-[1.5px] origin-left rounded-full bg-sky-300/70"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </LiquidGlass>
      </nav>
    </header>
  );
}
