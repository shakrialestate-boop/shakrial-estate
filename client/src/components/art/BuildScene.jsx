import { forwardRef } from 'react';

/**
 * The tower that is built in three stages. Drawn in its finished state, so it is
 * correct without JavaScript animation.
 */
const GROUND = 500;
const FLOOR = 46;
const FLOORS = Array.from({ length: 8 }, (_, i) => GROUND - FLOOR * (i + 1)); // bottom to top
const COLUMNS = [150, 214, 278, 342];

const BuildScene = forwardRef(function BuildScene({ className }, ref) {
  return (
    <svg ref={ref} viewBox="0 0 520 560" preserveAspectRatio="xMidYMax meet" className={className} role="img" aria-label="Illustration of a tower being built">
      {/* sky */}
      <g className="animate-drift fill-art-deep" opacity="0.5">
        <path d="M40 120h86a20 20 0 0 0-14-34 30 30 0 0 0-55 6 17 17 0 0 0-17 28Z" />
        <path d="M380 62h70a16 16 0 0 0-12-27 25 25 0 0 0-45 5 13 13 0 0 0-13 22Z" />
      </g>

      {/* crane */}
      <g>
        <path d="M452 500V70M470 500V70" className="stroke-art-mid" strokeWidth="4" />
        <path d={Array.from({ length: 14 }, (_, i) => `M452 ${500 - i * 30}L470 ${470 - i * 30}`).join('')} className="stroke-art-mid" strokeWidth="2" />
        <path d="M250 70H505M461 40L300 70M461 40L505 70M461 40V70" className="fill-none stroke-art-mid" strokeWidth="4" />
        <rect x="480" y="70" width="26" height="18" className="fill-art-deep" />
        <g className="animate-float">
          <path d="M290 70V76" className="stroke-art-line" strokeWidth="2" />
          <rect x="266" y="76" width="48" height="10" rx="2" className="fill-blue" />
        </g>
      </g>

      {/* ground */}
      <rect x="0" y={GROUND} width="520" height="60" className="fill-navy-hover" />
      <path d={`M0 ${GROUND}H520`} className="stroke-art-mid" strokeWidth="3" />

      {/* 1. foundation */}
      <g>
        <rect x="120" y="500" width="252" height="40" className="fill-navy stroke-art-deep" strokeDasharray="6 5" />
        {COLUMNS.map((x) => (
          <rect data-build="footing" key={x} x={x - 20} y="518" width="52" height="18" className="fill-art-line" />
        ))}
        {COLUMNS.map((x) => (
          <rect data-build="pier" key={x} x={x} y="500" width="12" height="20" className="fill-art-mid" />
        ))}
        <rect data-build="plinth" x="132" y="494" width="240" height="10" className="fill-art-line" />
      </g>

      {/* 2. grey structure */}
      <g>
        {FLOORS.map((y) => (
          <g data-build="frame" key={y}>
            {COLUMNS.map((x) => (
              <rect key={x} x={x} y={y} width="12" height={FLOOR} className="fill-art-mid" />
            ))}
            <rect x="140" y={y} width="224" height="9" className="fill-art-line" />
          </g>
        ))}
      </g>

      {/* 3. finishing */}
      <g>
        {FLOORS.map((y, floor) => (
          <g data-build="facade" key={y}>
            <rect x="140" y={y} width="224" height={FLOOR} className="fill-art-light" />
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                <rect x={156 + i * 52} y={y + 12} width="36" height="26" rx="3" className="fill-art-deep" />
                {(floor * 3 + i) % 5 === 0 && (
                  <rect x={156 + i * 52} y={y + 12} width="36" height="26" rx="3" className="animate-glow fill-accent-on-dark" />
                )}
              </g>
            ))}
            <rect x="134" y={y + FLOOR - 4} width="236" height="4" className="fill-art-line" />
          </g>
        ))}
        <g data-build="roof">
          <rect x="132" y={FLOORS.at(-1) - 12} width="240" height="12" className="fill-blue" />
          <rect x="206" y={FLOORS.at(-1) - 34} width="92" height="22" className="fill-art-sky" />
        </g>
        <g data-build="entrance">
          <rect x="228" y="462" width="48" height="38" rx="3" className="fill-blue" />
          <rect x="214" y="454" width="76" height="8" rx="4" className="fill-white" />
          {[78, 108, 408].map((x) => (
            <g key={x}>
              <rect x={x - 3} y="478" width="6" height="22" className="fill-art-mid" />
              <circle cx={x} cy="468" r="18" className="fill-art-green" />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
});

export default BuildScene;
