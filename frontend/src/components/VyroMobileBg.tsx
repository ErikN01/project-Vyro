import { useEffect, useRef } from 'react';
import './VyroMobileBg.css';

export default function VyroMobileBg() {
  const foilRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!foilRef.current) return;
    const foil: HTMLDivElement = foilRef.current;

    const t0 = performance.now();
    const DURATION = 11000;
    const COLORS = ['#4d9fff', '#8b5cf6', '#d855f0'];
    let raf: number;

    function ease(t: number) { return (1 - Math.cos(t * Math.PI)) / 2; }

    function tick() {
      const elapsed = (performance.now() - t0) % DURATION;
      const legDur = DURATION / COLORS.length;
      const legIdx = Math.floor(elapsed / legDur);
      const legT = ease((elapsed % legDur) / legDur);
      const pct = (legT * 100).toFixed(1);
      foil.style.backgroundColor = `color-mix(in oklch, ${COLORS[legIdx]}, ${COLORS[(legIdx + 1) % COLORS.length]} ${pct}%)`;
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      <div className="vyro-page-bg" aria-hidden>
        <div className="vyro-foil" ref={foilRef} />
        <div className="vyro-foil-glow" />
        <div className="vyro-grain" />
        <div className="vyro-vignette" />
        <div className="vyro-bottom-fade" />
      </div>

      {/* TL: winding route path */}
      <div className="vyro-icon-corner vyro-icon-tl" aria-hidden>
        <svg viewBox="0 0 90 90" fill="none">
          <path d="M6 40 C 20 26, 30 54, 46 42 S 74 20, 84 34"
            stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" />
          <circle cx="6"  cy="40" r="3.5" fill="#ffffff" opacity="0.6" />
          <circle cx="84" cy="34" r="3.5" fill="#ffffff" opacity="0.6" />
        </svg>
      </div>

      {/* TR: reward coin */}
      <div className="vyro-icon-corner vyro-icon-tr" aria-hidden>
        <svg viewBox="0 0 90 90" fill="none">
          <g transform="translate(45,45) rotate(6)">
            <circle r="34" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" />
            <circle r="26" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
            <path d="M-13 -11 L0 13 L13 -11"
              stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
          </g>
        </svg>
      </div>

      {/* BL: cadence / heartbeat pulse */}
      <div className="vyro-icon-corner vyro-icon-bl" aria-hidden>
        <svg viewBox="0 0 90 90" fill="none">
          <path d="M8 50 L28 50 L34 36 L42 62 L48 50 L82 50"
            stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
        </svg>
      </div>

      {/* BR: level-up chevrons */}
      <div className="vyro-icon-corner vyro-icon-br" aria-hidden>
        <svg viewBox="0 0 90 90" fill="none">
          <g transform="translate(45,44)">
            <path d="M-20 18 L0 -6 L20 18"
              stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
            <path d="M-20 32 L0 8 L20 32"
              stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.42" />
          </g>
        </svg>
      </div>
    </>
  );
}
