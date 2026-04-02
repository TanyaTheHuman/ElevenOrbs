import { useRef, useCallback, useEffect, type PointerEvent } from "react";

const SPRING_STIFFNESS = 8;
const SPRING_DAMPING = 4;
const DRAG_SENSITIVITY = 0.004;

interface UseTextureControlOptions {
  texture: number;
  onTextureChange: (v: number) => void;
}

export function useTextureControl({ texture, onTextureChange }: UseTextureControlOptions) {
  const smoothTexture = useRef(texture);
  const velocity = useRef(0);
  const isDragging = useRef(false);
  const lastY = useRef(0);
  const targetTexture = useRef(texture);

  useEffect(() => {
    targetTexture.current = texture;
  }, [texture]);

  const tick = useCallback(
    (delta: number) => {
      const dt = Math.min(delta, 0.05);
      const diff = targetTexture.current - smoothTexture.current;
      const springForce = diff * SPRING_STIFFNESS;
      velocity.current += springForce * dt;
      velocity.current *= Math.exp(-SPRING_DAMPING * dt);
      smoothTexture.current += velocity.current * dt;
      smoothTexture.current = Math.max(0, Math.min(1, smoothTexture.current));
    },
    []
  );

  const onPointerDown = useCallback((e: PointerEvent<HTMLElement>) => {
    isDragging.current = true;
    lastY.current = e.clientY;
  }, []);

  const onPointerMove = useCallback(
    (e: { clientY: number }) => {
      if (!isDragging.current) return;
      const dy = lastY.current - e.clientY;
      lastY.current = e.clientY;
      const next = Math.max(0, Math.min(1, targetTexture.current + dy * DRAG_SENSITIVITY));
      targetTexture.current = next;
      onTextureChange(next);
    },
    [onTextureChange]
  );

  const onPointerUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  return { smoothTexture, tick, onPointerDown, onPointerMove, onPointerUp };
}
