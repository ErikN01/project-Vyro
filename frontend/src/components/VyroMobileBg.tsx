import { useEffect, useRef } from 'react';
import './VyroMobileBg.css';

export default function VyroMobileBg() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hostRef.current) return;
    const host: HTMLDivElement = hostRef.current;

    const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

    function ring(
      cx: number, cy: number, r: number,
      frac: number, col: string, sw: number,
    ) {
      const C = 2 * Math.PI * r;
      const cx1 = cx.toFixed(1), cy1 = cy.toFixed(1), r1 = r.toFixed(1);
      const dash = `${(C * frac).toFixed(1)} ${C.toFixed(1)}`;
      const rot  = `rotate(-90 ${cx1} ${cy1})`;
      return (
        // Track
        `<circle cx="${cx1}" cy="${cy1}" r="${r1}" fill="none" stroke="rgba(120,120,180,.13)" stroke-width="${sw.toFixed(1)}"/>` +
        // Glow — wider semi-transparent arc (no filter:drop-shadow, stays on GPU layer)
        `<circle cx="${cx1}" cy="${cy1}" r="${r1}" fill="none" stroke="${col}" stroke-width="${(sw * 3).toFixed(1)}" stroke-linecap="round" stroke-dasharray="${dash}" transform="${rot}" opacity="0.18"/>` +
        // Progress arc
        `<circle cx="${cx1}" cy="${cy1}" r="${r1}" fill="none" stroke="${col}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" stroke-dasharray="${dash}" transform="${rot}"/>`
      );
    }

    // CSS animation on the <g> instead of rAF transform updates.
    // CSS animations run on the compositor thread on iOS → no scroll flicker.
    // transform-box:fill-box + transform-origin:center rotates around (cx,cy)
    // because all circles share the same center, so the group bbox is centered there.
    function spinG(dur: number, dir: number, inner: string) {
      const anim = dir === 1 ? 'vmb-spin-cw' : 'vmb-spin-ccw';
      const style = `transform-box:fill-box;transform-origin:center center;` +
                    `animation:${anim} ${dur}s linear infinite;will-change:transform;`;
      return `<g style="${style}">${inner}</g>`;
    }

    function build(W: number, H: number): string {
      if (W < 2 || H < 2) return '';
      const minD = Math.min(W, H);
      const cx = W / 2;
      const cy = H * 0.46;
      const baseR = minD * 0.30;
      const sw = clamp(minD * 0.02, 6, 16);

      // Three concentric rings: outer violet (72%), middle magenta (48%) reversed, inner blue (90%)
      const centralDefs: Array<[number, number, string, number, number]> = [
        [baseR,        0.72, '#8b5cf6', 22,  1],
        [baseR * 0.75, 0.48, '#d855f0', 17, -1],
        [baseR * 0.53, 0.90, '#4d9fff', 13,  1],
      ];
      let central = '';
      for (const [r, frac, col, dur, dir] of centralDefs) {
        central += spinG(dur, dir, ring(cx, cy, r, frac, col, sw));
      }

      // Five scattered member rings (static — no rotation)
      const scatterDefs: Array<[number, number, number, string, number]> = [
        [0.13, 0.15,  minD * 0.075, '#a06bff', 0.60],
        [0.86, 0.18,  minD * 0.055, '#4d9fff', 0.82],
        [0.14, 0.84,  minD * 0.050, '#d855f0', 0.45],
        [0.85, 0.80,  minD * 0.090, '#8b5cf6', 0.70],
        [0.50, 0.085, minD * 0.040, '#5fc8ff', 0.90],
      ];
      let extra = '';
      for (const [fx, fy, sr, col, frac] of scatterDefs) {
        const ssw = clamp(sr * 0.28, 3, 7);
        extra += `<g>${ring(W * fx, H * fy, sr, frac, col, ssw)}</g>`;
      }

      return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${central}${extra}</svg>`;
    }

    function render() {
      host.innerHTML = build(host.clientWidth, host.clientHeight);
    }

    let schedRaf: number | null = null;
    function schedule() {
      if (schedRaf !== null) cancelAnimationFrame(schedRaf);
      schedRaf = requestAnimationFrame(render);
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
      if (schedRaf !== null) cancelAnimationFrame(schedRaf);
      ro?.disconnect();
      if (!window.ResizeObserver) window.removeEventListener('resize', schedule);
      window.removeEventListener('orientationchange', schedule);
    };
  }, []);

  return <div className="vyro-mobile-bg" ref={hostRef} aria-hidden />;
}
