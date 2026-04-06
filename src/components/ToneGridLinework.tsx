import { useEffect, useRef } from "react";
import {
  TONE_RING_COUNT,
  TONE_RING_SEGMENTS,
  TONE_R_MAX_FRAC,
  TONE_R_MIN_FRAC,
  toneAmpGrit,
  toneAmpLow,
  toneFieldGrit,
  toneFieldLow,
} from "../lib/toneGridPattern";

export interface ToneGridLineworkProps {
  x: number;
  y: number;
}

/**
 * Canvas layer: concentric rings deformed by layered noise; Sharp ↑ turbulence, Gritty → grit.
 * Animates gently at rest via time; pointer-events none.
 */
export default function ToneGridLinework({ x, y }: ToneGridLineworkProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const padXRef = useRef(x);
  const padYRef = useRef(y);
  padXRef.current = x;
  padYRef.current = y;

  const timeRef = useRef(0);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;
    const onMq = () => {
      reducedMotionRef.current = mq.matches;
    };
    mq.addEventListener("change", onMq);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;

    const draw = () => {
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (w < 8 || h < 8) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const bw = Math.floor(w * dpr);
      const bh = Math.floor(h * dpr);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const half = Math.min(w, h) * 0.5;
      const px = padXRef.current;
      const py = padYRef.current;
      const ampLow = toneAmpLow(py);
      const ampGrit = toneAmpGrit(px);
      const t = reducedMotionRef.current ? 0 : timeRef.current;

      const rMin = half * TONE_R_MIN_FRAC;
      const rMax = half * TONE_R_MAX_FRAC;
      const rings = TONE_RING_COUNT;
      const seg = TONE_RING_SEGMENTS;

      ctx.strokeStyle = "rgba(0, 0, 0, 0.13)";
      ctx.lineWidth = 0.85;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      for (let i = 0; i < rings; i++) {
        const tRing = rings > 1 ? i / (rings - 1) : 0;
        const baseR = rMin + tRing * (rMax - rMin);
        const ringPhase = tRing * 0.55;

        ctx.beginPath();
        for (let s = 0; s <= seg; s++) {
          const theta = (s / seg) * Math.PI * 2;
          const nx = Math.cos(theta);
          const ny = Math.sin(theta);
          const u = nx * 3.0 + ringPhase;
          const v = ny * 3.0 + ringPhase;
          const gritU = u * 5.2 + nx * 1.1;
          const gritV = v * 5.2 + ny * 1.1;

          const low = toneFieldLow(u, v, t);
          const grit = toneFieldGrit(gritU, gritV);
          const radial =
            baseR + low * ampLow + grit * ampGrit;

          const pxPt = cx + nx * radial;
          const pyPt = cy + ny * radial;
          if (s === 0) ctx.moveTo(pxPt, pyPt);
          else ctx.lineTo(pxPt, pyPt);
        }
        ctx.closePath();
        ctx.stroke();
      }
    };

    const loop = () => {
      if (!reducedMotionRef.current) {
        timeRef.current += 0.011;
      }
      draw();
      raf = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(() => {
      draw();
    });
    ro.observe(parent);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mq.removeEventListener("change", onMq);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="quad-grid__tone-canvas"
      aria-hidden
    />
  );
}
