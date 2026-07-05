import { useEffect, useRef } from 'react';
import './VyroMobileBg.css';

export default function VyroMobileBg() {
  const foilRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!foilRef.current) return;
    const foil: HTMLDivElement = foilRef.current;

    // rAF-driven sweep — immune to OS/browser "reduce motion" pausing CSS animations.
    // Reproduces the same 0% → 200% over 26s timing as the old @keyframes rule.
    const t0 = performance.now();
    const DURATION = 26000;
    let raf: number;

    function tick() {
      const pct = ((performance.now() - t0) % DURATION) / DURATION * 200;
      foil.style.backgroundPosition = pct.toFixed(2) + '% 50%';
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      {/* Background — position:absolute so it spans the full .app height (not just
          one viewport like position:fixed). z-index:-1 keeps it behind all page
          content; .app's stacking context (from its fadeIn animation) ensures
          z-index:-1 children are still visible above .app's own background. */}
      <div className="vyro-page-bg" aria-hidden>
        <div className="vyro-foil" ref={foilRef} />
        <div className="vyro-vignette" />
        <div className="vyro-bottom-fade" />
      </div>

      {/* Four corner icons — fixed 90×90px boxes anchored to corners of .app with
          CSS variable clearances. Corner placement is the one zone guaranteed to
          stay empty regardless of how the real copy reflows. */}

      {/* Top-left: winding route/activity path with two endpoint dots */}
      <div className="vyro-icon-corner vyro-icon-tl" aria-hidden>
        <svg viewBox="0 0 90 90" fill="none">
          <path d="M6 40 C 20 26, 30 54, 46 42 S 74 20, 84 34"
            stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.18" />
          <circle cx="6"  cy="40" r="3.5" fill="#ffffff" opacity="0.24" />
          <circle cx="84" cy="34" r="3.5" fill="#ffffff" opacity="0.24" />
        </svg>
      </div>

      {/* Top-right: reward coin — outer ring, inner ring, chevron "V" */}
      <div className="vyro-icon-corner vyro-icon-tr" aria-hidden>
        <svg viewBox="0 0 90 90" fill="none">
          <g transform="translate(45,45) rotate(6)">
            <circle r="34" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.2" />
            <circle r="26" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.14" />
            <path d="M-13 -11 L0 13 L13 -11"
              stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.22" />
          </g>
        </svg>
      </div>

      {/* Bottom-left: cadence / heartbeat pulse */}
      <div className="vyro-icon-corner vyro-icon-bl" aria-hidden>
        <svg viewBox="0 0 90 90" fill="none">
          <path d="M8 50 L28 50 L34 36 L42 62 L48 50 L82 50"
            stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.17" />
        </svg>
      </div>

      {/* Bottom-right: stacked level-up chevrons echoing the Vyro brand mark */}
      <div className="vyro-icon-corner vyro-icon-br" aria-hidden>
        <svg viewBox="0 0 90 90" fill="none">
          <g transform="translate(45,44)">
            <path d="M-20 18 L0 -6 L20 18"
              stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.22" />
            <path d="M-20 32 L0 8 L20 32"
              stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.14" />
          </g>
        </svg>
      </div>
    </>
  );
}
