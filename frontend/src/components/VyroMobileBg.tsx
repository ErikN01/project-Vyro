import { useEffect, useRef } from 'react';
import './VyroMobileBg.css';

const ROUTE_D = 'M-20,360 L110,330 L230,350 L340,260 L460,280 L580,170 L700,190';
const COLORS = ['#4d9fff', '#8b5cf6', '#d855f0'];
const DUOTONE_DURATION = 11000;
const DASH_DURATION = 6000;

const START_X = ((-20) / 720) * 100;
const START_Y = (360  / 440) * 100;
const END_X   = (700  / 720) * 100;
const END_Y   = (190  / 440) * 100;

function ease(t: number) { return (1 - Math.cos(t * Math.PI)) / 2; }

export default function VyroMobileBg() {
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
    <div className="vyro-page-bg" aria-hidden>
      {/* Swap for a real <img className="vyro-photo"> when the athlete shot is ready */}
      <div className="vyro-photo-placeholder" />
      <div className="vyro-duotone-shade" />
      <div className="vyro-duotone" ref={duotoneRef} />
      <div className="vyro-top-fade" />
      <div className="vyro-bottom-fade" />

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
          {/* Animated white dash overlay — strokeDashoffset set each frame by rAF */}
          <path ref={dashRef} d={ROUTE_D} fill="none" stroke="#ffffff" strokeWidth="3"
            strokeLinecap="round" opacity="0.8" strokeDasharray="3 20" />
        </svg>

        {/* Start: blue glow dot */}
        <div className="vyro-route-dot"
          style={{ left: `${START_X.toFixed(2)}%`, top: `${START_Y.toFixed(2)}%` }} />

        {/* End: checkpoint ring + checkmark */}
        <div className="vyro-route-checkpoint"
          style={{ left: `${END_X.toFixed(2)}%`, top: `${END_Y.toFixed(2)}%` }}>
          <svg width="34" height="34" viewBox="0 0 34 34">
            <circle cx="17" cy="17" r="14" fill="none" stroke="#ffffff" strokeWidth="2" />
            <path d="M10 17.5 L14.5 22 L24 11" fill="none" stroke="#ffffff"
              strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}
