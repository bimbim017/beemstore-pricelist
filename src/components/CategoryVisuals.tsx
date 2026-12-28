import type { CategoryId } from '../data/services';

const asset = (file: string) => `${import.meta.env.BASE_URL}images/${file}`;

/** Subtle top-left glass specular glare overlay on each portfolio card */
function CardGlaze() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit]"
      style={{
        background:
          'linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.04) 36%, transparent 62%)',
        boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.38)',
      }}
    />
  );
}

/**
 * 1. Desain & Poligrafi: 3 fanned generated editorial posters
 *    (FEST 26 cyan/crimson, SEMI FINAL white/red, FINAL obsidian/torn metallic red)
 */
export function DesainPosterFan() {
  return (
    <div
      className="group/fan relative mx-auto h-[202px] w-[274px] select-none sm:h-[218px] sm:w-[296px]"
      aria-hidden="true"
    >
      {/* Back-left Festival Poster */}
      <div className="fan-card absolute left-2 top-5 h-[164px] w-[118px] -rotate-[16deg] overflow-hidden rounded-xl border border-cyan-300/40 bg-[#05101f] shadow-[0_18px_36px_rgba(0,0,0,0.72)] group-hover/fan:-translate-x-2.5 group-hover/fan:-rotate-[21deg] sm:h-[180px] sm:w-[130px]">
        <img
          src={asset('poster-fest.jpg')}
          alt=""
          draggable={false}
          decoding="async"
          className="h-full w-full object-cover"
        />
        <CardGlaze />
      </div>

      {/* Middle White & Crimson SEMI FINAL Poster */}
      <div className="fan-card absolute left-[66px] top-1.5 z-10 h-[172px] w-[124px] -rotate-[7deg] overflow-hidden rounded-xl border border-white/55 bg-[#f5f5f7] shadow-[0_22px_44px_rgba(0,0,0,0.72)] group-hover/fan:-translate-y-2 group-hover/fan:-rotate-[8deg] sm:left-[72px] sm:h-[188px] sm:w-[136px]">
        <img
          src={asset('poster-semifinal.jpg')}
          alt=""
          draggable={false}
          decoding="async"
          className="h-full w-full object-cover"
        />
        <CardGlaze />
      </div>

      {/* Front-right Obsidian & Torn Red FINAL Poster */}
      <div className="fan-card absolute right-1 top-0 z-20 h-[180px] w-[130px] rotate-[2.5deg] overflow-hidden rounded-xl border border-red-400/50 bg-[#120407] shadow-[0_26px_52px_rgba(0,0,0,0.82)] group-hover/fan:translate-x-2.5 group-hover/fan:-translate-y-1.5 group-hover/fan:rotate-[6.5deg] sm:h-[196px] sm:w-[142px]">
        <img
          src={asset('poster-final.jpg')}
          alt=""
          draggable={false}
          decoding="async"
          className="h-full w-full object-cover"
        />
        <CardGlaze />
      </div>
    </div>
  );
}

/**
 * 2. Infografis & Feed: 2 angled generated marketplace product infographic cards
 *    (PRO 65W blue gadget card behind + Glowing Smart Speaker 12:35 violet card in front)
 */
export function InfografisProductFan() {
  return (
    <div
      className="group/fan relative mx-auto h-[206px] w-[252px] select-none sm:h-[224px] sm:w-[276px]"
      aria-hidden="true"
    >
      {/* Back-right electric-blue tech gadget infographic */}
      <div className="fan-card absolute right-2 top-5 h-[170px] w-[130px] rotate-[14deg] overflow-hidden rounded-xl border border-sky-300/45 bg-[#1d4ed8] shadow-[0_20px_42px_rgba(0,0,0,0.7)] group-hover/fan:translate-x-3 group-hover/fan:rotate-[19deg] sm:h-[188px] sm:w-[142px]">
        <img
          src={asset('infographic-gadget.jpg')}
          alt=""
          draggable={false}
          decoding="async"
          className="h-full w-full object-cover"
        />
        <CardGlaze />
      </div>

      {/* Front-left royal indigo glowing Smart Speaker 12:35 infographic */}
      <div className="fan-card absolute left-1.5 top-0 z-20 h-[186px] w-[144px] rotate-[3deg] overflow-hidden rounded-xl border border-indigo-300/55 bg-[#120b2e] shadow-[0_26px_54px_rgba(0,0,0,0.86)] group-hover/fan:-translate-x-2 group-hover/fan:-translate-y-1.5 group-hover/fan:-rotate-[1.5deg] sm:h-[204px] sm:w-[158px]">
        <img
          src={asset('infographic-speaker.jpg')}
          alt=""
          draggable={false}
          decoding="async"
          className="h-full w-full object-cover"
        />
        <CardGlaze />
      </div>
    </div>
  );
}

/**
 * 3. Presentasi & PPT: 3 angled widescreen 16:9 presentation slides
 *    (Warm editorial deck underneath, Sky-blue GROWTH +148% analytics slide mid, Matte-emerald AERO X drone slide top)
 */
export function PresentasiSlideFan() {
  return (
    <div
      className="group/fan relative mx-auto h-[186px] w-[272px] select-none sm:h-[202px] sm:w-[296px]"
      aria-hidden="true"
    >
      {/* Bottom minimal architectural accent slide */}
      <div className="fan-card absolute bottom-1 left-4 h-[108px] w-[216px] -rotate-[3.5deg] overflow-hidden rounded-xl border border-amber-200/35 bg-gradient-to-br from-[#d9dfb8] via-[#b7c48e] to-[#687e4b] shadow-[0_14px_30px_rgba(0,0,0,0.6)] group-hover/fan:translate-y-2.5 group-hover/fan:-rotate-[6.5deg] sm:h-[118px] sm:w-[234px]">
        <div className="flex h-full items-end justify-between p-3.5">
          <div className="space-y-1">
            <div className="h-1.5 w-14 rounded bg-emerald-950/55" />
            <div className="h-1.5 w-24 rounded bg-emerald-950/35" />
          </div>
          <div className="grid grid-cols-3 gap-1">
            <div className="h-7 w-6 rounded-sm bg-emerald-950/25" />
            <div className="h-7 w-6 rounded-sm bg-emerald-950/35" />
            <div className="h-7 w-6 rounded-sm bg-emerald-950/20" />
          </div>
        </div>
        <CardGlaze />
      </div>

      {/* Middle generated sky-blue GROWTH +148% analytics slide */}
      <div className="fan-card absolute left-2 top-8 z-10 h-[116px] w-[224px] rotate-[1.5deg] overflow-hidden rounded-xl border border-sky-200/45 bg-[#0369a1] shadow-[0_20px_38px_rgba(0,0,0,0.68)] group-hover/fan:-translate-x-2 group-hover/fan:rotate-[-0.5deg] sm:h-[124px] sm:w-[244px]">
        <img
          src={asset('slide-analytics.jpg')}
          alt=""
          draggable={false}
          decoding="async"
          className="h-full w-full object-cover"
        />
        <CardGlaze />
      </div>

      {/* Top generated matte-emerald AERO X drone pitch deck slide */}
      <div className="fan-card absolute right-1 top-0 z-20 h-[126px] w-[240px] rotate-[5.5deg] overflow-hidden rounded-xl border border-emerald-200/50 bg-[#1e3a28] shadow-[0_26px_52px_rgba(0,0,0,0.82)] group-hover/fan:translate-x-2 group-hover/fan:-translate-y-2 group-hover/fan:rotate-[8.5deg] sm:h-[136px] sm:w-[260px]">
        <img
          src={asset('slide-drone.jpg')}
          alt=""
          draggable={false}
          decoding="async"
          className="h-full w-full object-cover"
        />
        <CardGlaze />
      </div>
    </div>
  );
}

/**
 * 4. Landing Page & Web: Angled sleek silver MacBook mockup displaying the generated SaaS landing page UI
 */
export function LandingLaptopMockup() {
  return (
    <div
      className="group/fan relative mx-auto flex h-[194px] w-[278px] items-center justify-center select-none sm:h-[212px] sm:w-[304px]"
      aria-hidden="true"
    >
      <div className="fan-card -rotate-[9deg] group-hover/fan:-translate-y-2 group-hover/fan:-rotate-[5deg]">
        {/* Laptop screen aluminum bezel */}
        <div className="relative mx-auto h-[142px] w-[232px] rounded-t-[13px] border-[4px] border-[#0f172a] bg-[#060b18] p-[2.5px] shadow-[0_24px_52px_rgba(0,0,0,0.82)] ring-1 ring-slate-200/45 sm:h-[156px] sm:w-[254px]">
          {/* Tiny camera dot */}
          <div className="absolute left-1/2 top-[2px] z-20 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-slate-500" />
          {/* Generated Crisp SaaS Landing Page Screenshot */}
          <div className="relative h-full w-full overflow-hidden rounded-[6px] bg-white">
            <img
              src={asset('web-landing.jpg')}
              alt=""
              draggable={false}
              decoding="async"
              className="h-full w-full object-cover object-top"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(125deg, rgba(255,255,255,0.22) 0%, transparent 42%)',
              }}
            />
          </div>
        </div>

        {/* Brushed aluminum laptop base deck */}
        <div className="relative mx-auto h-[10px] w-[268px] rounded-b-[11px] rounded-t-[2px] bg-gradient-to-b from-[#f1f5f9] via-[#cbd5e1] to-[#64748b] shadow-[0_16px_30px_rgba(0,0,0,0.78)] sm:w-[294px]">
          <div className="mx-auto h-[3px] w-14 rounded-b-full bg-slate-500/80" />
        </div>
      </div>
    </div>
  );
}

/**
 * 5. Undangan Digital: 2 angled sleek smartphone mockups showing dark-gold cover + generated floral RSVP UI
 */
export function UndanganPhoneFan() {
  return (
    <div
      className="group/fan relative mx-auto h-[212px] w-[260px] select-none sm:h-[228px] sm:w-[282px]"
      aria-hidden="true"
    >
      {/* Back-left Luxury Navy & Champagne Gold Wedding Cover Phone */}
      <div className="fan-card absolute left-4 top-4 h-[186px] w-[104px] -rotate-[12deg] overflow-hidden rounded-[22px] border-[3.5px] border-slate-800 bg-[#0b1029] p-[2px] shadow-[0_20px_42px_rgba(0,0,0,0.75)] ring-1 ring-amber-200/40 group-hover/fan:-translate-x-2.5 group-hover/fan:-rotate-[16deg] sm:h-[202px] sm:w-[114px]">
        <div
          className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-[17px] p-2.5 text-center"
          style={{
            background:
              'radial-gradient(circle at 50% 24%, rgba(251,191,36,0.28), transparent 58%), linear-gradient(180deg, #13193b 0%, #090e26 100%)',
          }}
        >
          {/* Dynamic island pill */}
          <div className="h-[5px] w-8 rounded-full bg-black/80" />

          <div className="my-auto space-y-1.5">
            <p className="text-[6px] font-semibold uppercase tracking-[0.22em] text-amber-200/80">
              The Wedding Of
            </p>
            <p className="font-serif text-[14px] font-bold italic leading-tight text-amber-100">
              Raka &amp;
              <br />
              Nadia
            </p>
            <p className="text-[6.5px] font-medium tracking-wider text-amber-200/85">
              12 Des 2026
            </p>

            {/* Countdown mini pills */}
            <div className="grid grid-cols-3 gap-1 pt-1">
              {[
                { v: '14', l: 'Hari' },
                { v: '08', l: 'Jam' },
                { v: '25', l: 'Mnt' },
              ].map((t) => (
                <div
                  key={t.l}
                  className="rounded border border-amber-200/30 bg-amber-300/10 py-0.5"
                >
                  <p className="text-[7.5px] font-extrabold leading-none text-amber-200">{t.v}</p>
                  <p className="text-[4.5px] text-amber-100/70">{t.l}</p>
                </div>
              ))}
            </div>
          </div>

          <span className="w-full rounded-full bg-gradient-to-r from-amber-300 to-yellow-500 py-1 text-[6.5px] font-extrabold tracking-wide text-slate-950 shadow">
            Buka Undangan
          </span>
        </div>
        <CardGlaze />
      </div>

      {/* Front-right Generated Floral RSVP & Amplop Digital Smartphone */}
      <div className="fan-card absolute right-5 top-0 z-20 h-[196px] w-[112px] rotate-[7deg] overflow-hidden rounded-[24px] border-[3.5px] border-slate-900 bg-[#f6f3ee] p-[2px] shadow-[0_26px_54px_rgba(0,0,0,0.85)] ring-1 ring-white/55 group-hover/fan:translate-x-2.5 group-hover/fan:-translate-y-1.5 group-hover/fan:rotate-[11deg] sm:h-[214px] sm:w-[122px]">
        <div className="relative h-full w-full overflow-hidden rounded-[19px]">
          <div className="absolute left-1/2 top-1.5 z-20 h-[5px] w-9 -translate-x-1/2 rounded-full bg-slate-950/90" />
          <img
            src={asset('undangan-digital.jpg')}
            alt=""
            draggable={false}
            decoding="async"
            className="h-full w-full object-cover object-top"
          />
        </div>
        <CardGlaze />
      </div>
    </div>
  );
}

/**
 * 6. Joki Game MLBB: 3 fanned esports rank & worker cards
 *    (Live 92% Winrate stats card left, Generated Cyber-Assassin poster mid, Generated Mythical Glory crest card front)
 */
export function MlbbEsportsFan() {
  return (
    <div
      className="group/fan relative mx-auto h-[204px] w-[274px] select-none sm:h-[222px] sm:w-[296px]"
      aria-hidden="true"
    >
      {/* Back-left Winrate & MVP Live Stats Card */}
      <div className="fan-card absolute left-2 top-5 h-[166px] w-[118px] -rotate-[15deg] overflow-hidden rounded-xl border border-cyan-300/40 bg-[#071029] shadow-[0_18px_36px_rgba(0,0,0,0.72)] group-hover/fan:-translate-x-2.5 group-hover/fan:-rotate-[20deg] sm:h-[182px] sm:w-[130px]">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 30% 25%, rgba(56,189,248,0.45), transparent 58%), linear-gradient(160deg, #0b1942 0%, #050a1f 100%)',
          }}
        />
        <div className="relative flex h-full flex-col justify-between p-3 text-left">
          <span className="w-fit rounded bg-cyan-400/20 px-1.5 py-0.5 text-[6.5px] font-bold tracking-wider text-cyan-200">
            LIVE STATS
          </span>
          <div>
            <p className="font-['Unbounded'] text-[20px] font-black leading-none text-cyan-300">
              92%
            </p>
            <p className="mt-0.5 text-[7px] font-semibold tracking-wider text-sky-100/85">
              WIN RATE
            </p>
            <div className="mt-2.5 space-y-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-cyan-400 to-blue-500" />
              </div>
              <p className="text-[6.5px] font-semibold text-amber-300">★ MVP 11.4 | STREAK 12×</p>
            </div>
          </div>
          <p className="text-[6.5px] font-bold tracking-widest text-white/65">100% MANUAL</p>
        </div>
        <CardGlaze />
      </div>

      {/* Middle Generated Cyber-Assassin Esports Card */}
      <div className="fan-card absolute left-[64px] top-2 z-10 h-[174px] w-[126px] -rotate-[5deg] overflow-hidden rounded-xl border border-fuchsia-300/45 bg-[#130829] shadow-[0_22px_44px_rgba(0,0,0,0.78)] group-hover/fan:-translate-y-2 group-hover/fan:-rotate-[7deg] sm:left-[72px] sm:h-[190px] sm:w-[136px]">
        <img
          src={asset('mlbb-cyber.jpg')}
          alt=""
          draggable={false}
          decoding="async"
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-2 text-center">
          <span className="rounded-full border border-fuchsia-300/45 bg-fuchsia-950/75 px-2 py-0.5 text-[6.5px] font-extrabold tracking-widest text-fuchsia-200">
            PRO WORKER
          </span>
        </div>
        <CardGlaze />
      </div>

      {/* Front-right Generated Mythical Glory Dragon Crest Card */}
      <div className="fan-card absolute right-1 top-0 z-20 h-[182px] w-[134px] rotate-[4deg] overflow-hidden rounded-xl border border-amber-300/60 bg-[#0b102d] shadow-[0_26px_54px_rgba(0,0,0,0.86)] group-hover/fan:translate-x-2.5 group-hover/fan:-translate-y-1.5 group-hover/fan:rotate-[8deg] sm:h-[198px] sm:w-[146px]">
        <img
          src={asset('mlbb-mythic.jpg')}
          alt=""
          draggable={false}
          decoding="async"
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#05081d]/92 via-[#05081d]/45 to-transparent px-2 pb-2 pt-5 text-center">
          <p className="font-['Unbounded'] text-[9.5px] font-black tracking-wide text-amber-300 drop-shadow">
            MYTHICAL GLORY
          </p>
        </div>
        <CardGlaze />
      </div>
    </div>
  );
}

export function CategoryVisual({ category }: { category: CategoryId }) {
  switch (category) {
    case 'desain':
      return <DesainPosterFan />;
    case 'infografis':
      return <InfografisProductFan />;
    case 'presentasi':
      return <PresentasiSlideFan />;
    case 'landing-page':
      return <LandingLaptopMockup />;
    case 'undangan-digital':
      return <UndanganPhoneFan />;
    case 'mlbb':
      return <MlbbEsportsFan />;
  }
}
