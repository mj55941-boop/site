import { useId } from 'react';

/* ------------------------------------------------------------------- Logo */
export function Logo({ className = 'size-9' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#08152C" />
      <path d="M14 46V26h4v20h-4zm10 0V20h4v26h-4zm12 0V20h4v26h-4zm10 0V26h4v20h-4z" fill="#DAC9A8" />
      <path d="M10 18h44l-4-5H14l-4 5z" fill="#C9A227" />
      <rect x="10" y="46" width="44" height="4" rx="1" fill="#C9A227" />
    </svg>
  );
}

/* --------------------------------------------- Cinematic Persepolis scene */
/**
 * Original vector artwork: a colonnade at dusk, drawn in an engraving style.
 * Purely decorative — the narrative text lives in real DOM next to it.
 */
export function PersepolisScene({ className = '', variant = 'hero' }) {
  const id = useId().replace(/[:]/g, '');
  const sky = `sky-${id}`;
  const glow = `glow-${id}`;
  const stone = `stone-${id}`;
  const fade = `fade-${id}`;

  const columns = [190, 330, 470, 610, 750, 890, 1030];

  return (
    <svg
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#050E1F" />
          <stop offset="55%" stopColor="#0C1F3D" />
          <stop offset="100%" stopColor="#1A3766" />
        </linearGradient>
        <radialGradient id={glow} cx="50%" cy="58%" r="52%">
          <stop offset="0%" stopColor="#C9A227" stopOpacity="0.42" />
          <stop offset="60%" stopColor="#B08A2E" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#B08A2E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={stone} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#DAC9A8" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#6E6047" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={fade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#050E1F" stopOpacity="0" />
          <stop offset="100%" stopColor="#050E1F" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      <rect width="1200" height="800" fill={`url(#${sky})`} />
      <ellipse cx="600" cy="470" rx="620" ry="360" fill={`url(#${glow})`} />

      {/* distant ridges */}
      <path
        d="M0 470 L120 410 L210 452 L330 380 L430 440 L540 396 L640 448 L760 386 L880 446 L1000 402 L1110 448 L1200 418 L1200 800 L0 800 Z"
        fill="#0A1830"
        opacity="0.85"
      />
      <path
        d="M0 512 L140 470 L260 500 L380 456 L500 498 L620 462 L740 502 L860 466 L980 502 L1100 470 L1200 496 L1200 800 L0 800 Z"
        fill="#071227"
      />

      {/* sun disc */}
      <circle cx="600" cy="392" r="58" fill="#C9A227" opacity="0.18" />
      <circle cx="600" cy="392" r="34" fill="#D9B75A" opacity="0.32" />

      {/* colonnade */}
      <g>
        {columns.map((x, i) => {
          const scale = 1 - Math.abs(i - 3) * 0.045;
          const top = 236 + (1 - scale) * 120;
          return (
            <g key={x} opacity={0.92}>
              {/* base */}
              <rect x={x - 30} y={640} width="60" height="18" rx="3" fill={`url(#${stone})`} opacity="0.55" />
              <rect x={x - 24} y={620} width="48" height="20" rx="3" fill={`url(#${stone})`} opacity="0.7" />
              {/* shaft */}
              <rect x={x - 15} y={top + 46} width="30" height={620 - top - 46} fill={`url(#${stone})`} opacity="0.5" />
              {/* flutes */}
              {[-9, -3, 3, 9].map((offset) => (
                <line
                  key={offset}
                  x1={x + offset}
                  y1={top + 52}
                  x2={x + offset}
                  y2={612}
                  stroke="#050E1F"
                  strokeOpacity="0.35"
                  strokeWidth="1.2"
                />
              ))}
              {/* capital: twin bull volutes */}
              <rect x={x - 26} y={top + 28} width="52" height="20" rx="3" fill={`url(#${stone})`} opacity="0.8" />
              <path
                d={`M${x - 26} ${top + 30} q -10 -18 6 -26 q 14 -8 20 6 M${x + 26} ${top + 30} q 10 -18 -6 -26 q -14 -8 -20 6`}
                fill="none"
                stroke="#DAC9A8"
                strokeOpacity="0.75"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {/* abacus */}
              <rect x={x - 34} y={top + 14} width="68" height="12" rx="2" fill={`url(#${stone})`} opacity="0.9" />
            </g>
          );
        })}
      </g>

      {/* stairway with relief band */}
      <g opacity="0.85">
        <path d="M60 700 L300 660 L300 676 L60 716 Z" fill="#0B1A33" />
        <path d="M1140 700 L900 660 L900 676 L1140 716 Z" fill="#0B1A33" />
        <path d="M0 660 H1200 V700 H0 Z" fill="#071227" />
        <g stroke="#C9A227" strokeOpacity="0.35" strokeWidth="1.4" fill="none">
          <path d="M0 676 H1200" />
          <path d="M0 688 H1200" />
        </g>
        {/* relief figures (abstract) */}
        {Array.from({ length: 11 }).map((_, i) => (
          <g key={i} opacity={0.5}>
            <circle cx={120 + i * 96} cy={682} r="4.5" fill="#DAC9A8" />
            <path d={`M${120 + i * 96} 688 v10`} stroke="#DAC9A8" strokeWidth="2" strokeLinecap="round" />
          </g>
        ))}
      </g>

      {/* foreground */}
      <rect x="0" y="700" width="1200" height="100" fill="#050E1F" />
      <rect x="0" y="640" width="1200" height="170" fill={`url(#${fade})`} />

      {/* dust motes */}
      <g fill="#E9DFC9">
        {[
          [140, 300, 2], [260, 214, 1.4], [410, 340, 1.8], [520, 250, 1.2],
          [700, 320, 2.2], [820, 240, 1.5], [960, 336, 1.7], [1080, 268, 1.3],
          [340, 430, 1.2], [640, 452, 1.6], [900, 420, 1.1],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} opacity={0.15 + (i % 4) * 0.08} />
        ))}
      </g>

      {variant === 'band' && <rect x="0" y="0" width="1200" height="800" fill="#08152C" opacity="0.25" />}
    </svg>
  );
}

/* ------------------------------------------------------ Category emblems */
const MOTIFS = {
  book: (
    <>
      <path d="M14 18h18a6 6 0 0 1 6 6v24a6 6 0 0 0-6-6H14Z" />
      <path d="M50 18H32a6 6 0 0 0-6 6v24a6 6 0 0 1 6-6h18Z" />
      <path d="M32 24v24" />
    </>
  ),
  signal: (
    <>
      <rect x="14" y="18" width="36" height="26" rx="3" />
      <path d="M22 52h20M32 44v8" />
      <path d="M24 34l6-7 5 5 7-9" />
    </>
  ),
  arch: (
    <>
      <path d="M14 50V26a18 18 0 0 1 36 0v24" />
      <path d="M22 50V27a10 10 0 0 1 20 0v23" />
      <path d="M10 50h44" />
    </>
  ),
  briefcase: (
    <>
      <rect x="12" y="24" width="40" height="26" rx="4" />
      <path d="M25 24v-5a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v5" />
      <path d="M12 35h40" />
    </>
  ),
  mountains: (
    <>
      <path d="M10 48l12-18 8 11 8-14 14 21z" />
      <circle cx="42" cy="20" r="4" />
      <path d="M10 54h44" />
    </>
  ),
  hands: (
    <>
      <path d="M32 18v10" />
      <circle cx="32" cy="15" r="3" />
      <path d="M20 32c0-5 5-9 12-9s12 4 12 9v10c0 6-5 10-12 10s-12-4-12-10z" />
      <path d="M24 44l-6 8M40 44l6 8" />
    </>
  ),
  columns: (
    <>
      <path d="M16 20h32M12 20l4-6h32l4 6" />
      <path d="M18 20v30M32 20v30M46 20v30" />
      <path d="M12 50h40" />
    </>
  ),
};

export function CategoryArt({ motif = 'columns', className = '', tone = 'light' }) {
  const dark = tone === 'dark';
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <svg viewBox="0 0 200 120" className="absolute inset-0 size-full" aria-hidden="true" preserveAspectRatio="none">
        <defs>
          <linearGradient id={`grad-${motif}-${tone}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={dark ? '#12294E' : '#F6F0E4'} />
            <stop offset="100%" stopColor={dark ? '#08152C' : '#EBE0CB'} />
          </linearGradient>
        </defs>
        <rect width="200" height="120" fill={`url(#grad-${motif}-${tone})`} />
        <g stroke={dark ? '#C9A227' : '#B9A583'} strokeOpacity="0.18" strokeWidth="1">
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 30} y1="0" x2={i * 30} y2="120" />
          ))}
          {Array.from({ length: 5 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 30} x2="200" y2={i * 30} />
          ))}
        </g>
        <circle cx="160" cy="26" r="34" fill="#C9A227" opacity={dark ? 0.12 : 0.16} />
      </svg>
      <svg
        viewBox="0 0 64 64"
        className="relative mx-auto size-14"
        fill="none"
        stroke={dark ? '#DAC9A8' : '#12294E'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {MOTIFS[motif] || MOTIFS.columns}
      </svg>
    </div>
  );
}

/* -------------------------------------------------------------- Ornament */
export function WingedDivider({ className = '' }) {
  return (
    <svg viewBox="0 0 400 24" className={className} aria-hidden="true" fill="none">
      <path d="M8 12h150" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
      <path d="M242 12h150" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
      <circle cx="200" cy="12" r="3.5" fill="currentColor" fillOpacity="0.7" />
      <path d="M176 12h12M212 12h12" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.6" />
      <path d="M164 12c6-6 12-6 12 0s-6 6-12 0ZM236 12c-6-6-12-6-12 0s6 6 12 0Z" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.5" />
    </svg>
  );
}
