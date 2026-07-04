import { useEffect, useRef } from 'react';
import './VyroMobileBg.css';

export default function VyroMobileBg() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hostRef.current) return;
    const host: HTMLDivElement = hostRef.current;

    const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

    // One ring = faint full track + a partial progress arc starting at the top.
    // No filter:drop-shadow — SVG filters break GPU compositing on iOS and cause
    // scroll flicker. Glow is approximated with a wider semi-transparent arc instead.
    function ring(
      cx: number, cy: number, r: number,
      frac: number, col: string, sw: number,
    ) {
      const C   = 2 * Math.PI * r;
      const cx1 = cx.toFixed(1), cy1 = cy.toFixed(1), r1 = r.toFixed(1);
      const dash = `${(C * frac).toFixed(1)} ${C.toFixed(1)}`;
      const rot  = `rotate(-90 ${cx1} ${cy1})`;
      return (
        `<circle cx="${cx1}" cy="${cy1}" r="${r1}" fill="none" stroke="rgba(120,120,180,.13)" stroke-width="${sw.toFixed(1)}"/>` +
        // Glow layer (wider, semi-transparent — GPU-safe replacement for drop-shadow)
        `<circle cx="${cx1}" cy="${cy1}" r="${r1}" fill="none" stroke="${col}" stroke-width="${(sw * 3).toFixed(1)}" stroke-linecap="round" stroke-dasharray="${dash}" transform="${rot}" opacity="0.18"/>` +
        // Progress arc
        `<circle cx="${cx1}" cy="${cy1}" r="${r1}" fill="none" stroke="${col}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round" stroke-dasharray="${dash}" transform="${rot}"/>`
      );
    }

    // Wrap a ring in a <g> that the rAF loop will rotate.
    // We use CSS style.transform (compositor-threaded) rather than the SVG transform
    // attribute (main-thread painted) — this is what prevents iOS scroll flicker.
    // transform-box:fill-box + transform-origin:center rotates around (cx,cy) because
    // all circles in the group share the same center, making the bbox centered there.
    function spinG(dur: number, dir: number, inner: string) {
      return (
        `<g data-spin="${dur}" data-dir="${dir}"` +
        ` style="transform-box:fill-box;transform-origin:center center;will-change:transform;">` +
        `${inner}</g>`
      );
    }

    function build(W: number, H: number): string {
      if (W < 2 || H < 2) return '';
      const minD = Math.min(W, H);
      const cx   = W / 2;
      const cy   = H * 0.46;
      const baseR = minD * 0.30;
      const sw    = clamp(minD * 0.02, 6, 16);

      // Three concentric rings: outer violet 72%, middle magenta 48% reversed, inner blue 90%
      const centralDefs: Array<[number, number, string, number, number]> = [
        [baseR,        0.72, '#8b5cf6', 22,  1],
        [baseR * 0.75, 0.48, '#d855f0', 17, -1],
        [baseR * 0.53, 0.90, '#4d9fff', 13,  1],
      ];
      let central = '';
      for (const [r, frac, col, dur, dir] of centralDefs) {
        central += spinG(dur, dir, ring(cx, cy, r, frac, col, sw));
      }

      // Five scattered member rings — static, no rotation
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

    // rAF animation loop — rotation is computed from elapsed time so it stays
    // continuous across SVG rebuilds (resize/rotate). Uses g.style.transform
    // (CSS transform → compositor thread) not setAttribute (SVG attr → main thread).
    const t0 = performance.now();
    let animRaf: number;

    function tick() {
      const now = (performance.now() - t0) / 1000;
      host.querySelectorAll<SVGGElement>('[data-spin]').forEach(g => {
        const dur = +(g.dataset.spin ?? 1);
        const dir = +(g.dataset.dir ?? 1);
        const ang = ((dir * (now / dur) * 360) % 360 + 360) % 360;
        g.style.transform = `rotate(${ang.toFixed(2)}deg)`;
      });
      animRaf = requestAnimationFrame(tick);
    }
    animRaf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animRaf);
      if (schedRaf !== null) cancelAnimationFrame(schedRaf);
      ro?.disconnect();
      if (!window.ResizeObserver) window.removeEventListener('resize', schedule);
      window.removeEventListener('orientationchange', schedule);
    };
  }, []);

  return <div className="vyro-mobile-bg" ref={hostRef} aria-hidden />;
}
