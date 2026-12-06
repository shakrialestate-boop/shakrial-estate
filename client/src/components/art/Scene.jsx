/** Original SVG illustrations, used until real photos are uploaded. */
const grid = (x, y, cols, rows, w, h, gx, gy) =>
  Array.from({ length: cols * rows }, (_, i) => (
    <rect key={`${x}-${y}-${i}`} x={x + (i % cols) * gx} y={y + Math.floor(i / cols) * gy} width={w} height={h} rx="2" className="fill-art-mid" />
  ));

const scenes = {
  house: (
    <>
      <rect x="80" y="150" width="190" height="100" className="fill-art-light stroke-art-line" />
      <rect x="140" y="105" width="190" height="50" className="fill-white stroke-art-line" />
      <rect x="100" y="170" width="70" height="55" className="fill-art-mid" />
      <rect x="195" y="170" width="55" height="80" className="fill-art-deep" />
      <rect x="160" y="120" width="150" height="22" className="fill-art-mid" />
      <circle cx="50" cy="220" r="28" className="fill-art-green" />
      <rect x="47" y="240" width="6" height="14" className="fill-art-deep" />
    </>
  ),
  apartments: (
    <>
      <rect x="55" y="90" width="130" height="160" className="fill-art-light stroke-art-line" />
      <rect x="205" y="50" width="140" height="200" className="fill-white stroke-art-line" />
      {grid(70, 105, 3, 5, 24, 18, 38, 28)}
      {grid(222, 68, 3, 6, 26, 18, 40, 29)}
    </>
  ),
  plot: (
    <>
      <path d="M40 250 L130 165 H300 L370 250 Z" className="fill-art-green" />
      <path d="M130 165 L140 250 M215 165 L250 250 M85 208 H335" className="fill-none stroke-art-light" strokeWidth="3" />
      <path d="M215 165 V105" className="stroke-art-deep" strokeWidth="4" />
      <path d="M215 105 H265 L252 119 L265 133 H215 Z" className="fill-blue" />
    </>
  ),
  tower: (
    <>
      <rect x="70" y="130" width="70" height="120" className="fill-art-light" />
      <rect x="260" y="95" width="75" height="155" className="fill-art-light" />
      <rect x="130" y="35" width="140" height="215" className="fill-white stroke-art-line" />
      {grid(148, 52, 3, 7, 28, 18, 38, 27)}
      {grid(82, 145, 2, 4, 18, 14, 28, 24)}
      {grid(274, 110, 2, 5, 20, 14, 30, 26)}
    </>
  ),
  balconies: (
    <>
      <rect x="110" y="40" width="180" height="210" className="fill-art-light stroke-art-line" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect x="128" y={55 + i * 32} width="144" height="20" className="fill-art-mid" />
          <rect x={i % 2 ? 100 : 160} y={70 + i * 32} width="140" height="8" rx="4" className="fill-white stroke-art-line" />
        </g>
      ))}
    </>
  ),
  villa: (
    <>
      <circle cx="320" cy="70" r="26" className="fill-art-light" />
      <rect x="60" y="165" width="150" height="85" className="fill-white stroke-art-line" />
      <rect x="175" y="115" width="160" height="135" className="fill-art-light stroke-art-line" />
      <rect x="165" y="108" width="180" height="10" className="fill-art-deep" />
      <rect x="195" y="135" width="120" height="45" className="fill-art-mid" />
      <rect x="85" y="190" width="45" height="60" className="fill-art-deep" />
      <rect x="145" y="190" width="45" height="35" className="fill-art-mid" />
      <circle cx="40" cy="220" r="26" className="fill-art-green" />
    </>
  ),
  city: (
    <>
      <path d="M0 215 L100 90 L175 170 L260 70 L400 215 Z" className="fill-art-mid" />
      {[[40, 190, 45], [100, 160, 40], [155, 200, 55], [225, 175, 40], [280, 195, 60], [350, 180, 35]].map(([x, y, w]) => (
        <rect key={x} x={x} y={y} width={w} height={250 - y} className="fill-art-light stroke-art-line" />
      ))}
    </>
  ),
};

/** contain: show the whole drawing (for tall boxes) instead of cropping to fill. */
export default function Scene({ kind = 'tower', contain = false }) {
  return (
    <svg viewBox="0 0 400 270" preserveAspectRatio={contain ? 'xMidYMax meet' : 'xMidYMax slice'} className="size-full bg-art-sky" aria-hidden="true">
      {scenes[kind] ?? scenes.tower}
      <rect x="-200" y="250" width="800" height="40" className="fill-art-line" />
    </svg>
  );
}
