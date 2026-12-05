type ContactMapProps = {
  /** Accessible description, e.g. the restaurant name and address. */
  label: string;
  /** Street names printed on the map. */
  streets: { main: string; cross: string; side: string };
};

/** Minor streets: a loose, slightly tilted city grid. */
const MINOR_STREETS = [
  "M-20 70 L420 40",
  "M-20 150 L420 128",
  "M-20 330 L420 318",
  "M-20 420 L420 412",
  "M40 -20 L60 520",
  "M140 -20 L150 520",
  "M300 -20 L292 520",
  "M370 -20 L356 520",
  "M-20 250 C80 230 120 300 200 268",
  "M230 -20 C250 80 210 150 236 240",
];

/** City blocks between the streets, as faint filled shapes. */
const BLOCKS = [
  "M66 80 L134 76 L136 140 L70 144 Z",
  "M158 74 L222 70 L226 120 L160 126 Z",
  "M248 64 L288 62 L290 118 L246 122 Z",
  "M66 340 L136 338 L138 404 L70 408 Z",
  "M160 336 L210 334 L214 404 L162 406 Z",
  "M302 328 L350 326 L348 400 L300 404 Z",
  "M10 160 L34 158 L38 228 L12 232 Z",
  "M302 150 L352 146 L350 196 L300 200 Z",
  "M376 140 L420 138 L420 300 L372 304 Z",
];

/**
 * Illustrated dark street map with the restaurant pinned in red. Not a real
 * map: a hand-drawn SVG of streets, blocks and a park, with the way in traced
 * in red. Scales to fill its box; no network requests.
 */
export function ContactMap({ label, streets }: ContactMapProps) {
  return (
    <svg
      viewBox="0 0 400 480"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`Map showing ${label}`}
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <radialGradient id="map-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E04448" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#E04448" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="map-vignette" cx="50%" cy="48%" r="70%">
          <stop offset="60%" stopColor="#0d0c0c" stopOpacity="0" />
          <stop offset="100%" stopColor="#0d0c0c" stopOpacity="0.85" />
        </radialGradient>
        <pattern id="map-park" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="#2a2626" strokeWidth="1.2" />
        </pattern>
      </defs>

      <rect width="400" height="480" fill="#121111" />

      {/* Blocks and a park. */}
      <g fill="#181616">
        {BLOCKS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <path d="M160 360 C150 420 190 470 260 462 C330 456 350 410 330 372 C300 340 200 330 160 360 Z" fill="url(#map-park)" stroke="#262222" />
      <text x="232" y="420" textAnchor="middle" className="fill-[#4a4343] text-[9px] uppercase tracking-[0.3em]">
        Park
      </text>

      {/* Minor streets. */}
      <g fill="none" stroke="#262323" strokeWidth="5" strokeLinecap="round">
        {MINOR_STREETS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>

      {/* Main roads, in muted red. */}
      <g fill="none" strokeLinecap="round">
        <path d="M-20 214 L420 196" stroke="#5a2427" strokeWidth="9" />
        <path d="M196 -20 L206 520" stroke="#5a2427" strokeWidth="9" />
        <path d="M-20 470 C120 440 260 300 420 268" stroke="#4a2023" strokeWidth="7" />
      </g>

      {/* The way in, traced in bright red along the roads: in on the diagonal
          road, then left up Ward Place to the pin. */}
      <path
        d="M420 268 C343.8 283.2 272.2 322.9 203 363.6 L200.5 216"
        fill="none"
        stroke="#E04448"
        strokeWidth="2.5"
        strokeDasharray="6 7"
        strokeLinecap="round"
      />

      {/* Street names. */}
      <g className="fill-[#7a706c] text-[9px] uppercase tracking-[0.22em]">
        <text x="40" y="206" transform="rotate(-2.3 40 206)">
          {streets.main}
        </text>
        <text x="214" y="90" transform="rotate(88.9 214 90)">
          {streets.cross}
        </text>
        <text x="60" y="142" transform="rotate(-2.9 60 142)">
          {streets.side}
        </text>
      </g>

      <rect width="400" height="480" fill="url(#map-vignette)" />

      {/* Pin, with a red glow and a soft red mark on the ground. */}
      <circle cx="204" cy="208" r="70" fill="url(#map-glow)" />
      <ellipse
        cx="204"
        cy="208"
        rx="16"
        ry="6"
        fill="#E04448"
        fillOpacity="0.35"
      />
      <g transform="translate(188 164)">
        <path
          d="M16 0C7.2 0 0 7 0 15.7 0 27.5 16 44 16 44s16-16.5 16-28.3C32 7 24.8 0 16 0Z"
          fill="#E04448"
        />
        <circle cx="16" cy="15.5" r="5.8" fill="#121111" />
      </g>
    </svg>
  );
}
