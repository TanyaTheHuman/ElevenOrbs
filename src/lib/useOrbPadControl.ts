import {
  useRef,
  useCallback,
  useEffect,
  type PointerEvent,
} from "react";

const SPRING_STIFFNESS = 8;
const SPRING_DAMPING = 4;
/** Inset from pad edges (matches quad-grid feel; avoids sticking to rim). */
const PAD_MARGIN = 0.02;

function clampPad(v: number): number {
  return Math.min(1 - PAD_MARGIN, Math.max(PAD_MARGIN, v));
}

interface UseOrbPadControlOptions {
  pad: { x: number; y: number };
  onPadChange: (next: { x: number; y: number }) => void;
}

/**
 * 2D pad on a DOM rect: x = Smooth→Gritty (left→right), y = Sharp→Deep (top→bottom),
 * same convention as the tone grid.
 */
export function useOrbPadControl({ pad, onPadChange }: UseOrbPadControlOptions) {
  const containerRef = useRef<HTMLDivElement>(null);
  const smoothX = useRef(pad.x);
  const smoothY = useRef(pad.y);
  const velX = useRef(0);
  const velY = useRef(0);
  const targetX = useRef(pad.x);
  const targetY = useRef(pad.y);
  const isDragging = useRef(false);

  useEffect(() => {
    targetX.current = pad.x;
    targetY.current = pad.y;
  }, [pad.x, pad.y]);

  const tick = useCallback((delta: number) => {
    const dt = Math.min(delta, 0.05);
    const stepAxis = (
      target: number,
      smooth: { current: number },
      vel: { current: number }
    ) => {
      const diff = target - smooth.current;
      const springForce = diff * SPRING_STIFFNESS;
      vel.current += springForce * dt;
      vel.current *= Math.exp(-SPRING_DAMPING * dt);
      smooth.current += vel.current * dt;
      smooth.current = Math.max(0, Math.min(1, smooth.current));
    };
    stepAxis(targetX.current, smoothX, velX);
    stepAxis(targetY.current, smoothY, velY);
  }, []);

  const setFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const el = containerRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const w = Math.max(1, r.width);
      const h = Math.max(1, r.height);
      const nx = clampPad((clientX - r.left) / w);
      const ny = clampPad((clientY - r.top) / h);
      targetX.current = nx;
      targetY.current = ny;
      onPadChange({ x: nx, y: ny });
    },
    [onPadChange]
  );

  const onPointerDown = useCallback(
    (e: PointerEvent<HTMLElement>) => {
      isDragging.current = true;
      setFromPointer(e.clientX, e.clientY);
    },
    [setFromPointer]
  );

  const onPointerMove = useCallback(
    (e: PointerEvent<HTMLElement>) => {
      if (!isDragging.current) return;
      setFromPointer(e.clientX, e.clientY);
    },
    [setFromPointer]
  );

  const onPointerUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  return {
    containerRef,
    smoothPadX: smoothX,
    smoothPadY: smoothY,
    tick,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
