import { useEffect, useRef } from 'react';
import './VyroMobileBg.css';

const ROUTE_D = 'M-20,360 L110,330 L230,350 L340,260 L460,280 L580,170 L700,190';
const COLORS = ['#4d9fff', '#8b5cf6', '#d855f0'];
const DUOTONE_DURATION = 11000;
const DASH_DURATION = 6000;

function ease(t: number) { return (1 - Math.cos(t * Math.PI)) / 2; }

interface Props {
  className?: string;
}

export default function VyroMobileBg({ className }: Props) {
  const duotoneRef = useRef<HTMLDivElement>(null);
  const dashRef    = useRef<SVGPathElement>(null);

  useEffect(() => {
    const duotone = duotoneRef.current;
    const dash    = dashRef.current;
    if (!duotone || !dash) return;

    // Rebind to explicitly non-null consts so TypeScript doesn't widen inside the closure
    const duotoneEl: HTMLDivElement  = duotone;
    const dashEl:    SVGPathElement  = dash;

    const t0 = performance.now();
    let raf: number;

    function tick() {
      const now = performance.now();

      const colorElapsed = (now - t0) % DUOTONE_DURATION;
      const legDur = DUOTONE_DURATION / COLORS.length;
      const legIdx = Math.floor(colorElapsed / legDur);
      const legT   = ease((colorElapsed % legDur) / legDur);
      const pct    = (legT * 100).toFixed(1);
      duotoneEl.style.backgroundColor =
        `color-mix(in oklch, ${COLORS[legIdx]}, ${COLORS[(legIdx + 1) % COLORS.length]} ${pct}%)`;

      const dashElapsed = (now - t0) % DASH_DURATION;
      dashEl.style.strokeDashoffset = (-((dashElapsed / DASH_DURATION) * 92)).toFixed(1);

      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className={`vyro-page-bg${className ? ` ${className}` : ''}`} aria-hidden>
      <div className="vyro-photo-placeholder" />
      <div className="vyro-duotone-shade" />
      <div className="vyro-duotone" ref={duotoneRef} />
      <div className="vyro-top-fade" />
      <div className="vyro-bottom-fade" />
      <div className="vyro-bg-logos">
        {[1,2,3,4,5,6].map(i => (
          <img key={i} src="/images/Vyro-logo2.png" alt="" />
        ))}
      </div>

      <div className="vyro-route-wrap">
        <svg viewBox="0 0 720 440">
          <defs>
            <linearGradient id="vyroRouteGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#4d9fff" />
              <stop offset="50%"  stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#d855f0" />
            </linearGradient>
          </defs>

          {/* Glow layer */}
          <path d={ROUTE_D} fill="none" stroke="url(#vyroRouteGrad)" strokeWidth="10"
            strokeLinecap="round" strokeLinejoin="round" opacity="0.55"
            style={{ filter: 'blur(6px)' }} />
          {/* Solid line */}
          <path d={ROUTE_D} fill="none" stroke="url(#vyroRouteGrad)" strokeWidth="4"
            strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
          {/* Animated white dash overlay */}
          <path ref={dashRef} d={ROUTE_D} fill="none" stroke="#ffffff" strokeWidth="3"
            strokeLinecap="round" opacity="0.8" strokeDasharray="3 20" />

          {/* Start marker — ring + filled dot in pink (bottom of gradient) */}
          <circle cx="20" cy="351" r="16" fill="#d855f0" opacity="0.18" style={{ filter: 'blur(7px)' }} />
          <circle cx="20" cy="351" r="11" fill="rgba(216,85,240,0.1)" stroke="#d855f0" strokeWidth="2.5" opacity="0.92" />
          <circle cx="20" cy="351" r="4.5" fill="#d855f0" opacity="0.95" />

          {/* End marker — circle with checkmark in blue (top of gradient) */}
          <circle cx="700" cy="190" r="16" fill="#4d9fff" opacity="0.18" style={{ filter: 'blur(7px)' }} />
          <circle cx="700" cy="190" r="11" fill="rgba(77,159,255,0.1)" stroke="#4d9fff" strokeWidth="2.5" opacity="0.95" />
          <path d="M694,190.5 L698,194.5 L706.5,186" fill="none" stroke="#4d9fff"
            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.95" />
        </svg>
      </div>
    </div>
  );
}
