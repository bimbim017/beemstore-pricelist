export type CategoryId =
  | 'desain'
  | 'infografis'
  | 'presentasi'
  | 'landing-page'
  | 'undangan-digital'
  | 'mlbb';

export interface PriceItem {
  id: string;
  category: CategoryId;
  name: string;
  price: number;
  unit?: string;
  column?: 'left' | 'right';
  defaultQty?: number;
  note?: string;
  calcPreset?: {
    unitPrice?: number;
    qty?: number;
    mlbbMode?: MlbbMode;
    mlbbTierId?: string;
    mlbbHeroReq?: boolean;
    webFullCustom?: boolean;
    undanganPackageId?: string;
    undanganAddMusic?: boolean;
    undanganAddDomain?: boolean;
  };
}

export interface CartItem {
  key: string;
  category: CategoryId;
  categoryLabel: string;
  title: string;
  detail: string;
  unitPrice: number;
  qty: number;
  unitLabel: string;
  subtotal: number;
}

export type SpeedOption = 'reguler' | 'express';
export type MlbbMode = 'rank' | 'grading' | 'mabar' | 'classic';

/**
 * Konfigurasi brand dan kontak. Silakan ubah nomor WhatsApp Anda di sini.
 */
export const BRAND_CONFIG = {
  brandName: 'beemStore',
  tagline: 'Jasa Desain, PPT, Landing Page, Undangan Digital & Push Rank MLBB',
  whatsappNumber: '6285779061082', // Format internasional tanpa "+" atau "0" di depan
  whatsappDisplay: '085779061082',
  instagramHandle: '@beemstore.id',
  operatingHours: '08.00 - 23.30 WIB (Setiap Hari)',
  expressMultiplier: 0.25, // +25% untuk layanan prioritas 24 jam
};

export const CATEGORY_META: Record<
  CategoryId,
  {
    id: CategoryId;
    shortLabel: string;
    title: string;
    subtitle: string;
    align: 'left' | 'right';
  }
> = {
  desain: {
    id: 'desain',
    shortLabel: 'Desain & Poligrafi',
    title: 'DESAIN & POLIGRAFI',
    subtitle: 'Visual cetak & digital siap pakai dengan resolusi tinggi',
    align: 'left',
  },
  infografis: {
    id: 'infografis',
    shortLabel: 'Infografis & Feed',
    title: 'INFOGRAFIS',
    subtitle: 'Konten visual produk & media sosial yang konversi tinggi',
    align: 'right',
  },
  presentasi: {
    id: 'presentasi',
    shortLabel: 'Presentasi & PPT',
    title: 'PRESENTASI & PPT',
    subtitle: 'Slide kuliah, pitch deck bisnis, hingga seminar dengan transisi rapi',
    align: 'left',
  },
  'landing-page': {
    id: 'landing-page',
    shortLabel: 'Landing Page',
    title: 'LANDING PAGE',
    subtitle: 'Website modern responsif untuk bisnis, portofolio, dan campaign',
    align: 'right',
  },
  'undangan-digital': {
    id: 'undangan-digital',
    shortLabel: 'Undangan Digital',
    title: 'UNDANGAN DIGITAL',
    subtitle: 'Undangan website & video untuk pernikahan, khitan, wisuda, hingga acara',
    align: 'left',
  },
  mlbb: {
    id: 'mlbb',
    shortLabel: 'Joki MLBB',
    title: 'JOKI GAME MLBB',
    subtitle: 'Push rank cepat, winrate terjaga, 100% dimainkan manual & aman',
    align: 'right',
  },
};

export const DESAIN_ITEMS: PriceItem[] = [
  {
    id: 'desain-poster',
    category: 'desain',
    name: 'Poster / Pamflet',
    price: 40000,
    column: 'left',
  },
  {
    id: 'desain-undangan',
    category: 'desain',
    name: 'Undangan / Flyer',
    price: 35000,
    column: 'left',
  },
  {
    id: 'desain-banner',
    category: 'desain',
    name: 'Banner / Spanduk',
    price: 45000,
    column: 'left',
  },
  {
    id: 'desain-idcard',
    category: 'desain',
    name: 'ID Card (5 pcs)',
    price: 30000,
    column: 'right',
  },
  {
    id: 'desain-menu',
    category: 'desain',
    name: 'Menu (1 hal)',
    price: 35000,
    column: 'right',
  },
  {
    id: 'desain-sertifikat',
    category: 'desain',
    name: 'Sertifikat / Piagam',
    price: 25000,
    column: 'right',
  },
];

export const INFOGRAFIS_ITEMS: PriceItem[] = [
  {
    id: 'info-1-slide',
    category: 'infografis',
    name: '1 Slide / Desain',
    price: 35000,
    unit: 'per slide',
    calcPreset: { qty: 1 },
  },
  {
    id: 'info-2-plus',
    category: 'infografis',
    name: '2 Slide atau lebih',
    price: 25000,
    unit: 'per slide',
    calcPreset: { qty: 3 },
  },
  {
    id: 'info-6-feed',
    category: 'infografis',
    name: 'Paket 6 Feed IG',
    price: 135000,
    unit: 'paket hemat',
    calcPreset: { qty: 6 },
  },
];

export const INFOGRAFIS_PERKS = [
  { label: 'Riset', highlight: 'kompetitor' },
  { label: 'Copywriting &', highlight: 'hook visual' },
  { label: 'Brief &', highlight: 'revisi 2×' },
];

export const PRESENTASI_ITEMS: PriceItem[] = [
  {
    id: 'ppt-5-20',
    category: 'presentasi',
    name: '5 s/d 20 slide',
    price: 9000,
    unit: '(per 1 slide)',
    calcPreset: { qty: 12 },
  },
  {
    id: 'ppt-21-40',
    category: 'presentasi',
    name: '21 s/d 40 slide',
    price: 7500,
    unit: '(per 1 slide)',
    calcPreset: { qty: 25 },
  },
  {
    id: 'ppt-41-plus',
    category: 'presentasi',
    name: '41+ slide',
    price: 6000,
    unit: '(per 1 slide)',
    calcPreset: { qty: 45 },
  },
];

export const LANDING_PAGE_ITEMS: PriceItem[] = [
  {
    id: 'web-2-4',
    category: 'landing-page',
    name: '2 s/d 4 blok',
    price: 115000,
    unit: '(per 1 blok)',
    calcPreset: { qty: 3, webFullCustom: false },
  },
  {
    id: 'web-5-plus',
    category: 'landing-page',
    name: '5+ blok',
    price: 95000,
    unit: '(per 1 blok)',
    calcPreset: { qty: 6, webFullCustom: false },
  },
  {
    id: 'web-full-custom',
    category: 'landing-page',
    name: 'Full Custom + Deploy',
    price: 590000,
    unit: '(siap online)',
    calcPreset: { qty: 1, webFullCustom: true },
  },
];

export interface UndanganPackage {
  id: string;
  name: string;
  price: number;
  desc: string;
}

export const UNDANGAN_PACKAGES: UndanganPackage[] = [
  {
    id: 'undangan-basic',
    name: 'Web Undangan Basic',
    price: 45000,
    desc: 'Tema pilihan, countdown, peta Google Maps, nama tamu unlimited',
  },
  {
    id: 'undangan-premium',
    name: 'Web Undangan Premium',
    price: 75000,
    desc: 'Full animasi, musik latar, galeri foto, RSVP, amplop digital',
  },
  {
    id: 'undangan-eksklusif',
    name: 'Web Eksklusif Custom',
    price: 120000,
    desc: 'Desain custom sesuai tema acara, buku tamu live, revisi fleksibel',
  },
  {
    id: 'undangan-video',
    name: 'Video Undangan Reels/Story',
    price: 35000,
    desc: 'Format vertikal HD 30-45 detik siap kirim ke WA & Instagram',
  },
];

export const UNDANGAN_ITEMS: PriceItem[] = [
  {
    id: 'undangan-basic',
    category: 'undangan-digital',
    name: 'Web Undangan Basic',
    price: 45000,
    column: 'left',
    calcPreset: { undanganPackageId: 'undangan-basic' },
  },
  {
    id: 'undangan-premium',
    category: 'undangan-digital',
    name: 'Web Undangan Premium',
    price: 75000,
    column: 'left',
    calcPreset: { undanganPackageId: 'undangan-premium' },
  },
  {
    id: 'undangan-eksklusif',
    category: 'undangan-digital',
    name: 'Web Eksklusif Custom',
    price: 120000,
    column: 'left',
    calcPreset: { undanganPackageId: 'undangan-eksklusif' },
  },
  {
    id: 'undangan-video',
    category: 'undangan-digital',
    name: 'Video Undangan Reels',
    price: 35000,
    column: 'right',
    calcPreset: { undanganPackageId: 'undangan-video' },
  },
  {
    id: 'undangan-music',
    category: 'undangan-digital',
    name: 'Add-on Musik & Galeri',
    price: 15000,
    column: 'right',
    calcPreset: { undanganPackageId: 'undangan-basic', undanganAddMusic: true },
  },
  {
    id: 'undangan-domain',
    category: 'undangan-digital',
    name: 'Custom Domain .com',
    price: 145000,
    column: 'right',
    calcPreset: { undanganPackageId: 'undangan-premium', undanganAddDomain: true },
  },
];

export interface MlbbRankTier {
  id: string;
  label: string;
  pricePerStar: number;
  badge: string;
}

export const MLBB_RANK_TIERS: MlbbRankTier[] = [
  { id: 'epic-legend', label: 'Epic → Legend', pricePerStar: 4500, badge: 'Populer' },
  { id: 'legend-mythic', label: 'Legend → Mythic', pricePerStar: 6500, badge: 'Best Seller' },
  { id: 'mythic-honor', label: 'Mythic → Honor (25★)', pricePerStar: 9500, badge: 'Worker' },
  { id: 'honor-glory', label: 'Honor → Glory (50★)', pricePerStar: 13000, badge: 'High Tier' },
];

export const MLBB_ITEMS: PriceItem[] = [
  {
    id: 'mlbb-epic-legend',
    category: 'mlbb',
    name: 'Epic → Legend',
    price: 4500,
    unit: '/ ★',
    column: 'left',
    calcPreset: { mlbbMode: 'rank', mlbbTierId: 'epic-legend', qty: 5 },
  },
  {
    id: 'mlbb-legend-mythic',
    category: 'mlbb',
    name: 'Legend → Mythic',
    price: 6500,
    unit: '/ ★',
    column: 'left',
    calcPreset: { mlbbMode: 'rank', mlbbTierId: 'legend-mythic', qty: 5 },
  },
  {
    id: 'mlbb-grading',
    category: 'mlbb',
    name: 'Mythic Grading (10×)',
    price: 75000,
    unit: 'paket',
    column: 'left',
    calcPreset: { mlbbMode: 'grading', qty: 1 },
  },
  {
    id: 'mlbb-honor-glory',
    category: 'mlbb',
    name: 'Mythic → Glory',
    price: 9500,
    unit: '/ ★',
    column: 'left',
    calcPreset: { mlbbMode: 'rank', mlbbTierId: 'mythic-honor', qty: 5 },
  },
  {
    id: 'mlbb-mabar',
    category: 'mlbb',
    name: 'Jasa Mabar Ranked',
    price: 9000,
    unit: '/ match',
    column: 'right',
    calcPreset: { mlbbMode: 'mabar', qty: 3 },
  },
  {
    id: 'mlbb-classic',
    category: 'mlbb',
    name: 'Push WR Classic',
    price: 5000,
    unit: '/ match',
    column: 'right',
    calcPreset: { mlbbMode: 'classic', qty: 5 },
  },
  {
    id: 'mlbb-req-hero',
    category: 'mlbb',
    name: 'Req Hero / MVP',
    price: 2000,
    unit: '+/match',
    column: 'right',
    calcPreset: { mlbbMode: 'rank', mlbbTierId: 'legend-mythic', qty: 5, mlbbHeroReq: true },
  },
];

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getPptUnitPrice(slides: number): { unitPrice: number; tierLabel: string } {
  if (slides >= 41) return { unitPrice: 6000, tierLabel: 'Tier Hemat 41+ slide' };
  if (slides >= 21) return { unitPrice: 7500, tierLabel: 'Tier Menengah 21-40 slide' };
  return { unitPrice: 9000, tierLabel: 'Tier Standar 5-20 slide' };
}

export function getInfografisPricing(slides: number): {
  unitPrice: number;
  subtotal: number;
  tierLabel: string;
} {
  if (slides === 6) {
    return {
      unitPrice: 22500,
      subtotal: 135000,
      tierLabel: 'Paket Spesial 6 Feed IG (Hemat Rp 15.000)',
    };
  }
  if (slides >= 2) {
    return {
      unitPrice: 25000,
      subtotal: slides * 25000,
      tierLabel: 'Harga Grosir 2+ slide',
    };
  }
  return {
    unitPrice: 35000,
    subtotal: 35000,
    tierLabel: 'Harga Satuan 1 slide',
  };
}

export function getLandingPagePricing(blocks: number, isFullCustom: boolean): {
  unitPrice: number;
  subtotal: number;
  tierLabel: string;
} {
  if (isFullCustom) {
    return {
      unitPrice: 590000,
      subtotal: 590000,
      tierLabel: 'Full Custom + Deploy Domain/Vercel',
    };
  }
  if (blocks >= 5) {
    return {
      unitPrice: 95000,
      subtotal: blocks * 95000,
      tierLabel: 'Tier Hemat 5+ blok',
    };
  }
  return {
    unitPrice: 115000,
    subtotal: blocks * 115000,
    tierLabel: 'Tier Standar 2-4 blok',
  };
}

export interface OrderMessagePayload {
  items: CartItem[];
  speed: SpeedOption;
  customerName: string;
  deadline: string;
  mlbbUserId: string;
  notes: string;
}

export function calculateOrderTotals(items: CartItem[], speed: SpeedOption) {
  const baseTotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const expressFee = speed === 'express' ? Math.round(baseTotal * BRAND_CONFIG.expressMultiplier) : 0;
  const grandTotal = baseTotal + expressFee;
  return { baseTotal, expressFee, grandTotal };
}

export function buildOrderMessage(payload: OrderMessagePayload): string {
  const { baseTotal, expressFee, grandTotal } = calculateOrderTotals(payload.items, payload.speed);
  const hasMlbb = payload.items.some((item) => item.category === 'mlbb');

  const lines: string[] = [
    `Halo admin *${BRAND_CONFIG.brandName}*! Saya mau order jasa dengan detail berikut:`,
    '',
    '*Daftar Layanan:*',
  ];

  payload.items.forEach((item, index) => {
    lines.push(
      `${index + 1}. ${item.title} (${item.detail}): ${formatIDR(item.subtotal)}`
    );
  });

  lines.push('');
  lines.push(
    `Kecepatan: ${
      payload.speed === 'express' ? 'Express Prioritas 24 Jam (+25%)' : 'Reguler (Standar)'
    }`
  );
  if (payload.customerName.trim()) {
    lines.push(`Nama: ${payload.customerName.trim()}`);
  }
  if (payload.deadline.trim()) {
    lines.push(`Target Deadline: ${payload.deadline.trim()}`);
  }
  if (hasMlbb && payload.mlbbUserId.trim()) {
    lines.push(`User ID / Server MLBB: ${payload.mlbbUserId.trim()}`);
  }
  if (payload.notes.trim()) {
    lines.push(`Catatan / Brief: ${payload.notes.trim()}`);
  }

  lines.push('');
  lines.push(`Subtotal: ${formatIDR(baseTotal)}`);
  if (expressFee > 0) {
    lines.push(`Biaya Express (+25%): ${formatIDR(expressFee)}`);
  }
  lines.push(`*Total Estimasi: ${formatIDR(grandTotal)}*`);
  lines.push('');
  lines.push('Mohon info antrean & metode pembayarannya ya. Terima kasih!');

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
