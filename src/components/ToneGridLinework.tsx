import { useEffect, useRef } from "react";
import {
  TONE_PATTERN_FIXED_CENTER,
  TONE_RING_SEGMENTS,
  TONE_RING_STEP_FRAC,
  TONE_RING_TIME_STAGGER,
  TONE_THETA_TIME_STAGGER,
  TONE_VISUAL_MODE,
  drawToneTapPulse,
  toneAmpGrit,
  toneAmpLow,
  toneAmpSharp,
  toneFieldGrit,
  toneFieldLow,
  toneFieldSharp,
  toneLineWidthFromY,
  toneRingRadiiFromCenter,
} from "../lib/toneGridPattern";
import {
  stepTouchEnergy,
  touchAmpBoostGrit,
  touchAmpBoostLow,
  touchLineWidthBoost,
} from "../lib/toneTouchEnergy";

export interface ToneGridLineworkProps {
  x: number;
  y: number;
}

/**
 * Canvas layer: linework rings are centred on the grid; dot + pad values only drive style & touch.
 */
export default function ToneGridLinework({ x, y }: ToneGridLineworkProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const padXRef = useRef(x);
  const padYRef = useRef(y);
  padXRef.current = x;
  padYRef.current = y;

  const timeRef = useRef(0);
  const reducedMotionRef = useRef(false);

  const lastPadRef = useRef<{ x: number; y: number } | null>(null);
  const energyRef = useRef(0);
  const smoothEnergyRef = useRef(0);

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

      const px = padXRef.current;
      const py = padYRef.current;
      const tRaw = reducedMotionRef.current ? 0 : timeRef.current;
      const rm = reducedMotionRef.current;

      const last = lastPadRef.current;
      const stepped = stepTouchEnergy(
        px,
        py,
        last?.x ?? null,
        last?.y ?? null,
        energyRef.current,
        smoothEnergyRef.current,
        rm
      );
      energyRef.current = stepped.energy;
      smoothEnergyRef.current = stepped.smoothEnergy;
      lastPadRef.current = { x: px, y: py };

      const smoothE = smoothEnergyRef.current;
      /** Full-speed noise time when idle; touch only nudges amplitudes / width */
      const t = tRaw;
      const ampMulLow = touchAmpBoostLow(smoothE);
      const ampMulGrit = touchAmpBoostGrit(smoothE);

      if (TONE_VISUAL_MODE === "tapPulse") {
        const cx = px * w;
        const cy = py * h;
        drawToneTapPulse(ctx, cx, cy, w, h, py, tRaw, rm);
        return;
      }

      const cx = TONE_PATTERN_FIXED_CENTER ? w * 0.5 : px * w;
      const cy = TONE_PATTERN_FIXED_CENTER ? h * 0.5 : py * h;
      const ampLow = toneAmpLow(py, px) * ampMulLow;
      const ampSharp = toneAmpSharp(py) * ampMulLow;
      const ampGrit = toneAmpGrit(px) * ampMulGrit;

      const { rMin, rMax } = toneRingRadiiFromCenter(cx, cy, w, h);
      const seg = TONE_RING_SEGMENTS;
      const minSide = Math.min(w, h);
      const ringStep = minSide * TONE_RING_STEP_FRAC;

      ctx.strokeStyle = "rgba(0, 0, 0, 0.13)";
      ctx.lineWidth = toneLineWidthFromY(py) * touchLineWidthBoost(smoothE);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      let ringIndex = 0;
      for (let baseR = rMin; baseR <= rMax + ringStep * 0.25; baseR += ringStep) {
        const ri = ringIndex;
        ringIndex += 1;
        const ringPhase = ri * 0.55;
        const tRing = t + ri * TONE_RING_TIME_STAGGER;

        ctx.beginPath();
        for (let s = 0; s <= seg; s++) {
          const theta = (s / seg) * Math.PI * 2;
          const nx = Math.cos(theta);
          const ny = Math.sin(theta);
          const u = nx * 3.0 + ringPhase;
          const v = ny * 3.0 + ringPhase;

          const tSample = tRing + theta * TONE_THETA_TIME_STAGGER;
          const low = toneFieldLow(u, v, tSample);
          const sharp = toneFieldSharp(theta, ringPhase, tSample);
          const grit = toneFieldGrit(tRing, ri, theta);
          const radial = baseR + low * ampLow + sharp * ampSharp + grit * ampGrit;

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
