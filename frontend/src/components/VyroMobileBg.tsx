import { useEffect, useRef } from 'react';
import './VyroMobileBg.css';

export default function VyroMobileBg() {
  const hostRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hostRef.current || !iconRef.current) return;
    const host: HTMLDivElement = hostRef.current;
    const iconLayer: HTMLDivElement = iconRef.current;

    function icon(opacity: number) {
      return `stroke:#ffffff;opacity:${opacity};fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;`;
    }

    function build(W: number, H: number): string {
      if (W < 2 || H < 2) return '';
      const s = Math.min(W, H) / 440;
      function pt(x: number, y: number): [number, number] {
        return [x * (W / 720), y * (H / 440)];
      }

      let svg = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">`;

      // Route/activity path — quiet gap below store buttons, above closing tagline
      // (~68% H), never under the nav or any text
      const r1 = pt(40, 300),  r2 = pt(90, 280),  r3 = pt(100, 310),
            r4 = pt(150, 296), r5 = pt(220, 276),  r6 = pt(260, 292);
      svg += `<path d="M${r1[0]} ${r1[1]} C ${r2[0]} ${r2[1]}, ${r3[0]} ${r3[1]}, ${r4[0]} ${r4[1]} S ${r5[0]} ${r5[1]}, ${r6[0]} ${r6[1]}" style="${icon(0.16)}"/>`;
      svg += `<circle cx="${r1[0]}" cy="${r1[1]}" r="4" fill="#ffffff" opacity=".22"/>`;
      svg += `<circle cx="${r6[0]}" cy="${r6[1]}" r="4" fill="#ffffff" opacity=".22"/>`;

      // Reward coin — same quiet gap, right side (~83% W, ~68% H)
      const cx = W * 0.833, cy = H * 0.68, cr = 34 * s;
      svg += `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(6)">` +
             `<circle r="${cr.toFixed(1)}" style="${icon(0.18)}"/>` +
             `<circle r="${(cr * 0.76).toFixed(1)}" style="${icon(0.13)}"/>` +
             `<path d="M${(-cr * 0.38).toFixed(1)} ${(-cr * 0.33).toFixed(1)} L0 ${(cr * 0.38).toFixed(1)} L${(cr * 0.38).toFixed(1)} ${(-cr * 0.33).toFixed(1)}" style="${icon(0.2)}"/>` +
             `</g>`;

      // XP lightning spark — mid-right (~65% W, 68% H)
      const sx = W * 0.653, sy = H * 0.682;
      svg += `<path transform="rotate(6 ${sx.toFixed(1)} ${sy.toFixed(1)})" d="`
           + `M${sx.toFixed(1)} ${(sy - 50 * s).toFixed(1)} `
           + `L${(sx - 22 * s).toFixed(1)} ${sy.toFixed(1)} `
           + `L${(sx - 4 * s).toFixed(1)} ${sy.toFixed(1)} `
           + `L${(sx - 26 * s).toFixed(1)} ${(sy + 44 * s).toFixed(1)} `
           + `L${(sx + 12 * s).toFixed(1)} ${(sy - 8 * s).toFixed(1)} `
           + `L${(sx - 8 * s).toFixed(1)} ${(sy - 8 * s).toFixed(1)} Z" style="${icon(0.17)}"/>`;

      // Cadence / heartbeat pulse — bottom-left, simple zig-zag
      const p = [pt(60, 380), pt(110, 380), pt(128, 340), pt(150, 410), pt(168, 380), pt(210, 380)];
      svg += `<path d="M${p.map(q => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L')}" style="${icon(0.15)}"/>`;

      // Level-up chevrons — bottom-right (~83% W, 82% H), echo brand mark
      const chx = W * 0.833, chy = H * 0.818;
      svg += `<g transform="translate(${chx.toFixed(1)},${chy.toFixed(1)})">` +
             `<path d="M${(-22 * s).toFixed(1)} ${(20 * s).toFixed(1)} L0 ${(-6 * s).toFixed(1)} L${(22 * s).toFixed(1)} ${(20 * s).toFixed(1)}" style="${icon(0.2)}"/>` +
             `<path d="M${(-22 * s).toFixed(1)} ${(34 * s).toFixed(1)} L0 ${(8 * s).toFixed(1)} L${(22 * s).toFixed(1)} ${(34 * s).toFixed(1)}" style="${icon(0.13)}"/>` +
             `</g>`;

      // Checkpoint ring — same quiet gap, left-of-center (~21% W, ~68% H)
      const ringP = pt(150, 300);
      svg += `<circle cx="${ringP[0].toFixed(1)}" cy="${ringP[1].toFixed(1)}" r="${(14 * s).toFixed(1)}" style="${icon(0.14)}"/>`;

      svg += '</svg>';
      return svg;
    }

    function render() {
      iconLayer.innerHTML = build(host.clientWidth, host.clientHeight);
    }

    let raf: number | null = null;
    function schedule() {
      if (raf !== null) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(render);
    }

    render();

    let ro: ResizeObserver | undefined;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(schedule);
      ro.observe(host);
    } else {
      window.addEventListener('resize', schedule);
    }
    window.addEventListener('orientationchange', schedule);

    return () => {
      if (raf !== null) cancelAnimationFrame(raf);
      ro?.disconnect();
      if (!window.ResizeObserver) window.removeEventListener('resize', schedule);
      window.removeEventListener('orientationchange', schedule);
    };
  }, []);

  return (
    <div className="vyro-mobile-bg" ref={hostRef} aria-hidden>
      <div className="vyro-foil" />
      <div className="vyro-vignette" />
      <div className="vyro-bottom-fade" />
      <div className="vyro-icons" ref={iconRef} />
    </div>
  );
}
