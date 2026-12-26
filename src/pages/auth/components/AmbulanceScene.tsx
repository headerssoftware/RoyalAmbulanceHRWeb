/** [x, width, height] of each skyline block, standing on the road at y = 440 */
const farBlocks = [[-60, 90, 150], [40, 60, 210], [110, 80, 120], [560, 70, 190], [640, 90, 130], [740, 60, 230], [810, 110, 160], [930, 70, 200]];
const nearBlocks = [[-20, 80, 90], [70, 54, 140], [600, 60, 110], [700, 70, 80], [790, 50, 130], [860, 90, 95]];

/** The skyline repeats every CITY_WIDTH units so it can scroll in a seamless loop (see scene-city in index.css) */
const CITY_WIDTH = 1060;
const City = ({ blocks, className, opacity }: { blocks: number[][]; className: string; opacity: number }) => (
  <g className={className} fill="#fff" fillOpacity={opacity}>
    {[-1, 0, 1, 2].flatMap((tile) =>
      blocks.map(([x, w, h]) => <rect key={`${tile}:${x}`} x={x + tile * CITY_WIDTH} y={440 - h} width={w} height={h} rx="5" />),
    )}
  </g>
);

const Wheel = ({ cx }: { cx: number }) => (
  <g transform={`translate(${cx} 428)`}>
    <circle r="37" fill="#3b0a14" />
    <circle r="21" fill="#e8eaf0" />
    <g className="scene-wheel" stroke="#9aa3b5" strokeWidth="4" strokeLinecap="round">
      <path d="M0-15V15M-15 0H15M-10.6-10.6 10.6 10.6M-10.6 10.6 10.6-10.6" />
    </g>
    <circle r="6" fill="#64708a" />
  </g>
);

/** Decorative login artwork: an ambulance driving past the city. Animations are in index.css. */
export function AmbulanceScene() {
  return (
    <svg viewBox="80 0 740 520" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e9ecf3" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d7ecfb" />
          <stop offset="1" stopColor="#86b4d6" />
        </linearGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffdf7e" />
          <stop offset="1" stopColor="#d99a1c" />
        </linearGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff3c4" stopOpacity="0.65" />
          <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="flash">
          <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Rounded diamonds, from the company emblem */}
      <g transform="translate(450 270) rotate(45)" fill="none" stroke="url(#gold)">
        <rect x="-150" y="-150" width="300" height="300" rx="70" fill="#fff" fillOpacity="0.07" strokeWidth="3" strokeOpacity="0.75" />
        <rect x="-205" y="-205" width="410" height="410" rx="95" strokeWidth="1.5" strokeOpacity="0.4" />
        <rect x="-265" y="-265" width="530" height="530" rx="120" strokeWidth="1" strokeOpacity="0.2" />
      </g>

      <City blocks={farBlocks} className="scene-city scene-city-far" opacity={0.07} />
      <City blocks={nearBlocks} className="scene-city" opacity={0.09} />

      {/* Road */}
      <rect x="-600" y="440" width="2100" height="400" fill="#6d0819" />
      <rect x="-600" y="440" width="2100" height="4" fill="#fff" fillOpacity="0.25" />
      <path className="scene-road" d="M-600 492H1500" stroke="#ffd873" strokeOpacity="0.75" strokeWidth="6" strokeDasharray="56 44" strokeLinecap="round" />

      <ellipse cx="450" cy="466" rx="265" ry="9" fill="#3b0a14" fillOpacity="0.5" />
      <path d="M696 372 960 330V452L696 396Z" fill="url(#beam)" />

      <g className="scene-van">
        <circle className="scene-flash" cx="470" cy="196" r="85" fill="url(#flash)" />
        <rect x="430" y="196" width="80" height="16" rx="7" fill="#fff" />
        <rect className="scene-flash" x="433" y="190" width="36" height="17" rx="7" fill="#ff5a6b" />
        <rect className="scene-flash scene-flash-alt" x="471" y="190" width="36" height="17" rx="7" fill="#4aa3ff" />

        {/* Body */}
        <path d="M212 232q0-24 24-24H540q22 0 34 18l48 74 50 14q26 8 26 34v58q0 20-20 20H232q-20 0-20-20Z" fill="url(#body)" />
        <path d="M212 338H694q4 6 4 14v22H212Z" fill="#c8102e" />
        <path d="M212 380H698v7H212Z" fill="url(#gold)" />
        <path d="M212 400H698v6q0 20-20 20H232q-20 0-20-20Z" fill="#cfd5e1" />

        {/* Cab */}
        <path d="M520 232h20q10 0 16 9l38 59q3 6-4 6H520q-6 0-6-6v-62q0-6 6-6Z" fill="url(#glass)" />
        <path d="M540 236 562 302H548L526 236Z" fill="#fff" fillOpacity="0.45" />
        <path d="M502 222V416M608 312V400" stroke="#b9c1d0" strokeWidth="2" />
        <rect x="516" y="320" width="24" height="6" rx="3" fill="#8a94a8" />
        <path d="M676 350h20q3 10 2 22h-16q-6 0-6-6Z" fill="#ffe08a" />
        <rect x="664" y="404" width="44" height="16" rx="8" fill="#8a94a8" />
        <rect x="206" y="346" width="10" height="26" rx="4" fill="#ff7b87" />

        {/* Side window and medical cross */}
        <rect x="404" y="234" width="80" height="58" rx="9" fill="url(#glass)" />
        <path d="M426 234h18l-20 58h-18Z" fill="#fff" fillOpacity="0.4" />
        <path d="M390 222V416" stroke="#b9c1d0" strokeWidth="2" />
        <g transform="translate(300 272)">
          <rect x="-34" y="-34" width="68" height="68" rx="17" transform="rotate(45)" fill="url(#gold)" />
          <circle r="33" fill="#a60d26" />
          <path d="M-7-20H7V-7H20V7H7V20H-7V7H-20V-7H-7Z" fill="#fff" />
        </g>
        <text x="304" y="364" textAnchor="middle" fill="#fff" fontSize="19" fontWeight="700" letterSpacing="2.5">AMBULANCE</text>

        {/* Wheel arches */}
        <path d="M250 428a46 46 0 0 1 92 0ZM574 428a46 46 0 0 1 92 0Z" fill="#59101e" />
      </g>
      <Wheel cx={296} />
      <Wheel cx={620} />

      {/* Speed lines */}
      <g className="scene-speed" stroke="#fff" strokeLinecap="round" strokeWidth="4">
        <path d="M96 290H180" strokeOpacity="0.5" />
        <path d="M50 330H164" strokeOpacity="0.3" />
        <path d="M110 372H184" strokeOpacity="0.4" />
      </g>
    </svg>
  );
}
