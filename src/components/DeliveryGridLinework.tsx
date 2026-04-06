import { useEffect, useRef } from "react";
import { drawDeliveryPattern } from "../lib/deliveryGenerative";

export interface DeliveryGridLineworkProps {
  x: number;
  y: number;
}

/**
 * Canvas: procedural delivery pattern (see `DELIVERY_PATTERN_MODE` in deliveryGenerative.ts).
 * Same pad + time refs as tone linework.
 */
export default function DeliveryGridLinework({ x, y }: DeliveryGridLineworkProps) {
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

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, bw, bh);

      const t = reducedMotionRef.current ? 0 : timeRef.current;
      drawDeliveryPattern(
        ctx,
        w,
        h,
        dpr,
        t,
        padYRef.current,
        reducedMotionRef.current
      );
    };

    const loop = () => {
      if (!reducedMotionRef.current) {
        timeRef.current += 0.011;
      }
      draw();
      raf = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(() => draw());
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
      className="quad-grid__delivery-canvas"
      aria-hidden
    />
  );
}
