import { useId } from 'react';

// Generated artwork used wherever a real photo is not available yet.
// Pure SVG, so it can never show as a broken image.
const BG = {
  almonds: ['#EADBC6', '#C9A56E'],
  cashews: ['#F5EBDD', '#D9BE8F'],
  pistachios: ['#E7E3C8', '#A9B27A'],
  dates: ['#E9D3B5', '#8A5A3A'],
  walnuts: ['#EFE0CB', '#B98A5A'],
  raisins: ['#E8D8C4', '#7A4B3A'],
  'mixed-dry-fruits': ['#F2E4CE', '#C99B5A'],
};

const SHAPES = {
  almonds: (
    <g>
      <path d="M0,-20 C13,-9 13,11 0,20 C-13,11 -13,-9 0,-20Z" fill="#B98A5A" />
      <path d="M0,-16 C4,-6 4,6 0,15" stroke="#E2C089" strokeWidth="1.4" fill="none" />
    </g>
  ),
  cashews: (
    <path d="M-15,-9 C-6,-18 13,-13 15,2 C16,13 6,19 -2,15 C4,9 2,1 -6,1 C-13,1 -18,-2 -15,-9Z" fill="#E4C48A" stroke="#C9A56E" strokeWidth="1" />
  ),
  pistachios: (
    <g>
      <ellipse rx="11" ry="15" fill="#E9DDB8" stroke="#C9B982" strokeWidth="1" />
      <ellipse rx="6" ry="9" fill="#8FA45A" />
      <path d="M0,-15 L0,-5" stroke="#C9B982" strokeWidth="1.2" />
    </g>
  ),
  dates: (
    <g>
      <ellipse rx="10" ry="18" fill="#5A3420" />
      <ellipse cx="-3" cy="-5" rx="2" ry="7" fill="#8A5A3A" />
    </g>
  ),
  walnuts: (
    <g>
      <circle r="16" fill="#B98A5A" stroke="#96693A" strokeWidth="1" />
      <path d="M0,-16 C-5,-4 -5,4 0,16 M0,-16 C5,-4 5,4 0,16" stroke="#96693A" strokeWidth="1.3" fill="none" />
    </g>
  ),
  raisins: <ellipse rx="9" ry="6.5" fill="#4B2E2B" />,
};

const ORDER = ['almonds', 'cashews', 'pistachios', 'dates', 'walnuts', 'raisins'];
const SPOTS = [
  [55, 68, -20, 1.5], [108, 52, 30, 1.4], [150, 92, 70, 1.6], [72, 118, 110, 1.5],
  [118, 136, -50, 1.4], [42, 160, 20, 1.3], [160, 150, -10, 1.3], [100, 96, 0, 1.7], [150, 44, 200, 1.1],
];

export default function NutArt({ category = 'mixed-dry-fruits', className = '' }) {
  const uid = useId();
  const [from, to] = BG[category] || BG['mixed-dry-fruits'];
  const gid = `bg-${category}-${uid}`;
  const keys = category === 'mixed-dry-fruits' || !SHAPES[category] ? ORDER : [category];
  return (
    <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={`${category.replace(/-/g, ' ')} artwork`}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill={`url(#${gid})`} />
      <circle cx="100" cy="100" r="78" fill="#FBF8F3" opacity="0.28" />
      {SPOTS.map(([x, y, r, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
          {SHAPES[keys[i % keys.length]]}
        </g>
      ))}
    </svg>
  );
}
