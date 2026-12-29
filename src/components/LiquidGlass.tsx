import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

const mapCache = new Map<string, string>();

/**
 * Generates an SDF convex-lens displacement map for a rounded rectangle.
 * Flat in the interior, refracting progressively harder toward the glass bezel rim.
 */
function buildLensDisplacementMap(
  w: number,
  h: number,
  radius: number,
  bezel: number,
  curve = 1.75
): string {
  const scale = Math.min(1, 260 / Math.max(w, h, 1));
  const cw = Math.max(4, Math.round(w * scale));
  const ch = Math.max(4, Math.round(h * scale));
  const r = Math.min(radius * scale, cw / 2, ch / 2);
  const bz = Math.max(2, Math.min(bezel * scale, cw / 2, ch / 2));

  const key = `${cw}x${ch}r${Math.round(r)}b${Math.round(bz)}c${curve}`;
  const cached = mapCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(cw, ch);
  const hx = cw / 2;
  const hy = ch / 2;

  const sdf = (px: number, py: number) => {
    const qx = Math.abs(px - hx) - (hx - r);
    const qy = Math.abs(py - hy) - (hy - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  };

  const eps = 0.75;
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const depth = -sdf(px, py);
      let R = 128;
      let G = 128;

      if (depth > 0 && depth < bz) {
        const t = 1 - depth / bz;
        const mag = 0.55 * Math.pow(t, curve) + 0.45 * (1 - Math.sqrt(Math.max(0, 1 - t * t)));
        const gx = sdf(px + eps, py) - sdf(px - eps, py);
        const gy = sdf(px, py + eps) - sdf(px, py - eps);
        const len = Math.hypot(gx, gy);
        if (len > 1e-6) {
          R = 128 + 127 * (-gx / len) * mag;
          G = 128 + 127 * (-gy / len) * mag;
        }
      }

      const idx = (y * cw + x) * 4;
      img.data[idx] = R;
      img.data[idx + 1] = G;
      img.data[idx + 2] = 128;
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const url = canvas.toDataURL('image/png');
  if (mapCache.size > 48) mapCache.clear();
  mapCache.set(key, url);
  return url;
}

/**
 * Enable expensive SVG backdrop refraction only on desktop Chromium (fine pointer, >= 1024px).
 * Mobile / touch devices stay on pure fast CSS glass so scrolling remains silky smooth.
 */
function supportsDesktopSvgBackdrop(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  if (window.innerWidth < 1024) return false;
  if (window.matchMedia?.('(pointer: coarse)').matches) return false;
  const ua = navigator.userAgent;
  return /(Chrome|Chromium|Edg)\//.test(ua) && !/Android|Mobile|CriOS|FxiOS|OPT\//.test(ua);
}

interface LiquidGlassProps {
  children?: ReactNode;
  className?: string;
  contentClassName?: string;
  radius?: number;
  bezel?: number;
  refraction?: number;
  dispersion?: number;
  blur?: number;
  saturation?: number;
  tint?: string;
  interactive?: boolean;
  style?: CSSProperties;
}

/**
 * Adaptive Liquid Glass Surface:
 * - Desktop Chromium: full convex-lens SVG bezel refraction + prismatic highlights + pointer glow.
 * - Mobile / Safari / Firefox: ultra-lightweight pure CSS liquid glass (no SVG displacement overhead).
 */
export function LiquidGlass({
  children,
  className = '',
  contentClassName = '',
  radius = 24,
  bezel = 24,
  refraction = 42,
  dispersion = 0,
  blur = 8,
  saturation = 150,
  tint = 'rgba(248, 250, 252, 0.84)',
  interactive = false,
  style,
}: LiquidGlassProps) {
  const uid = 'lqg' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const wrapRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [mapUrl, setMapUrl] = useState('');
  const [canRefract, setCanRefract] = useState(false);

  useEffect(() => {
    const sync = () => setCanRefract(supportsDesktopSvgBackdrop());
    sync();
    window.addEventListener('resize', sync, { passive: true });
    return () => window.removeEventListener('resize', sync);
  }, []);

  useLayoutEffect(() => {
    if (!canRefract || refraction <= 0) return;
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    let timer: number | undefined;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(measure, 110);
    });
    ro.observe(el);
    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
    };
  }, [canRefract, refraction]);

  useEffect(() => {
    if (!canRefract || refraction <= 0 || size.w < 12 || size.h < 12) return;
    const effBezel = Math.min(bezel, Math.min(size.w, size.h) * 0.42);
    const t = window.setTimeout(() => {
      setMapUrl(buildLensDisplacementMap(size.w, size.h, radius, effBezel, 1.75));
    }, mapUrl ? 80 : 0);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canRefract, refraction, size.w, size.h, radius, bezel]);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const el = glassRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
    el.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
    el.style.setProperty('--glow-o', '1');
  }, []);

  const handlePointerLeave = useCallback(() => {
    const el = glassRef.current;
    if (!el) return;
    el.style.setProperty('--glow-o', '0');
  }, []);

  const active = canRefract && refraction > 0 && Boolean(mapUrl) && size.w > 0 && size.h > 0;
  const effBezel = Math.min(bezel, Math.min(size.w || 100, size.h || 100) * 0.42);
  const scale = Math.min(refraction, effBezel * 1.65) * 1.85;

  // Lightweight CSS blur on mobile (capped at 10px), full optical filter on desktop Chromium
  const backdropValue = active
    ? `url(#${uid}) blur(${blur}px) saturate(${saturation}%)`
    : `blur(${Math.min(Math.max(blur, 8), 12)}px) saturate(145%)`;

  const svgFilterPortal =
    active && typeof document !== 'undefined'
      ? createPortal(
          <svg
            aria-hidden="true"
            width="0"
            height="0"
            style={{ position: 'fixed', top: 0, left: 0, pointerEvents: 'none' }}
          >
            <filter
              id={uid}
              x="0"
              y="0"
              width={size.w}
              height={size.h}
              filterUnits="userSpaceOnUse"
              primitiveUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={mapUrl}
                x="0"
                y="0"
                width={size.w}
                height={size.h}
                preserveAspectRatio="none"
                result="map"
              />
              {dispersion > 0 ? (
                <>
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="map"
                    scale={scale * (1 + dispersion)}
                    xChannelSelector="R"
                    yChannelSelector="G"
                    result="rd"
                  />
                  <feColorMatrix
                    in="rd"
                    type="matrix"
                    values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                    result="r"
                  />
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="map"
                    scale={scale}
                    xChannelSelector="R"
                    yChannelSelector="G"
                    result="gd"
                  />
                  <feColorMatrix
                    in="gd"
                    type="matrix"
                    values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                    result="g"
                  />
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="map"
                    scale={scale * (1 - dispersion)}
                    xChannelSelector="R"
                    yChannelSelector="G"
                    result="bd"
                  />
                  <feColorMatrix
                    in="bd"
                    type="matrix"
                    values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                    result="b"
                  />
                  <feBlend in="r" in2="g" mode="screen" result="rg" />
                  <feBlend in="rg" in2="b" mode="screen" />
                </>
              ) : (
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="map"
                  scale={scale}
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              )}
            </filter>
          </svg>,
          document.body
        )
      : null;

  return (
    <div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`liquid-glass-shell relative ${interactive ? 'liquid-glass-interactive' : ''} ${className}`}
      style={{ borderRadius: radius, ...style }}
    >
      <div
        ref={glassRef}
        aria-hidden="true"
        className="liquid-glass-surface"
        style={{
          borderRadius: radius,
          background: tint,
          backdropFilter: backdropValue,
          WebkitBackdropFilter: backdropValue,
        }}
      />

      <div className={`relative z-10 ${contentClassName}`}>{children}</div>

      {svgFilterPortal}
    </div>
  );
}
