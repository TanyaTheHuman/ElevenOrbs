import {
  useCallback,
  useRef,
  type PointerEvent as ReactPointerEvent,
  type KeyboardEvent,
} from "react";
import type { GridSpec } from "../lib/voiceGridConfig";
import DeliveryGridLinework from "./DeliveryGridLinework";
import ToneGridLinework from "./ToneGridLinework";

export interface QuadGridPadProps {
  spec: GridSpec;
  x: number;
  y: number;
  onChange: (next: { x: number; y: number }) => void;
  ariaLabel: string;
  /** Tone tab: animated concentric linework driven by pad position */
  toneLinework?: boolean;
  /** Delivery tab: procedural nested-square pattern (motion wired later) */
  deliveryLinework?: boolean;
}

const DOT_PX = 35;

export default function QuadGridPad({
  spec,
  x,
  y,
  onChange,
  ariaLabel,
  toneLinework = false,
  deliveryLinework = false,
}: QuadGridPadProps) {
  const innerRef = useRef<HTMLDivElement>(null);
  const draggingDot = useRef(false);
  const draggingPlot = useRef(false);

  const clampToInner = useCallback(
    (clientX: number, clientY: number) => {
      const el = innerRef.current;
      if (!el) return { x, y };
      const r = el.getBoundingClientRect();
      const hw = DOT_PX / 2 / Math.max(1, r.width);
      const hh = DOT_PX / 2 / Math.max(1, r.height);
      const nx = (clientX - r.left) / Math.max(1, r.width);
      const ny = (clientY - r.top) / Math.max(1, r.height);
      return {
        x: Math.min(1 - hw, Math.max(hw, nx)),
        y: Math.min(1 - hh, Math.max(hh, ny)),
      };
    },
    [x, y]
  );

  const onDotPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLButtonElement>) => {
      if (!draggingDot.current) return;
      onChange(clampToInner(e.clientX, e.clientY));
    },
    [clampToInner, onChange]
  );

  const onDotPointerUp = useCallback(() => {
    draggingDot.current = false;
  }, []);

  const onDotPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      draggingPlot.current = false;
      draggingDot.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      onChange(clampToInner(e.clientX, e.clientY));
    },
    [clampToInner, onChange]
  );

  const onInnerPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!draggingPlot.current) return;
      onChange(clampToInner(e.clientX, e.clientY));
    },
    [clampToInner, onChange]
  );

  const onInnerPointerUp = useCallback(() => {
    draggingPlot.current = false;
  }, []);

  const onInnerPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest("button.quad-grid__dot")) return;
      draggingDot.current = false;
      draggingPlot.current = true;
      const el = innerRef.current;
      if (el) el.setPointerCapture(e.pointerId);
      onChange(clampToInner(e.clientX, e.clientY));
    },
    [clampToInner, onChange]
  );

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>) => {
      const el = innerRef.current;
      const r = el?.getBoundingClientRect();
      const hw = r ? DOT_PX / 2 / Math.max(1, r.width) : 0.05;
      const hh = r ? DOT_PX / 2 / Math.max(1, r.height) : 0.05;
      const step = e.shiftKey ? 0.1 : 0.03;
      let nx = x;
      let ny = y;
      if (e.key === "ArrowLeft") nx = Math.max(hw, x - step);
      if (e.key === "ArrowRight") nx = Math.min(1 - hw, x + step);
      if (e.key === "ArrowUp") ny = Math.max(hh, y - step);
      if (e.key === "ArrowDown") ny = Math.min(1 - hh, y + step);
      if (nx !== x || ny !== y) {
        e.preventDefault();
        onChange({ x: nx, y: ny });
      }
    },
    [x, y, onChange]
  );

  return (
    <div className="quad-grid" role="group" aria-label={ariaLabel}>
      <div className="quad-grid__plot">
        <div
          ref={innerRef}
          className="quad-grid__inner"
          onPointerDown={onInnerPointerDown}
          onPointerMove={onInnerPointerMove}
          onPointerUp={onInnerPointerUp}
          onPointerCancel={onInnerPointerUp}
        >
          {toneLinework ? <ToneGridLinework x={x} y={y} /> : null}
          {deliveryLinework ? <DeliveryGridLinework x={x} y={y} /> : null}
          <svg
            className="quad-grid__svg"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
          >
            <line x1="50" y1="0" x2="50" y2="100" className="quad-grid__axis" />
            <line x1="0" y1="50" x2="100" y2="50" className="quad-grid__axis" />
          </svg>

          <span
            className="quad-grid__axis-label quad-grid__axis-label--v-top"
            aria-hidden
          >
            {spec.top}
          </span>
          <span
            className="quad-grid__axis-label quad-grid__axis-label--v-bottom"
            aria-hidden
          >
            {spec.bottom}
          </span>
          <span
            className="quad-grid__axis-label quad-grid__axis-label--h-left"
            aria-hidden
          >
            {spec.left}
          </span>
          <span
            className="quad-grid__axis-label quad-grid__axis-label--h-right"
            aria-hidden
          >
            {spec.right}
          </span>

          <button
            type="button"
            className="quad-grid__dot"
            aria-label={`${ariaLabel} position`}
            aria-valuetext={`${spec.left}–${spec.right} ${Math.round(x * 100)}%, ${spec.top}–${spec.bottom} ${Math.round(y * 100)}%`}
            style={{
              width: DOT_PX,
              height: DOT_PX,
              left: `${x * 100}%`,
              top: `${y * 100}%`,
            }}
            onPointerDown={onDotPointerDown}
            onPointerMove={onDotPointerMove}
            onPointerUp={onDotPointerUp}
            onPointerCancel={onDotPointerUp}
            onKeyDown={onKeyDown}
          />
        </div>
      </div>
    </div>
  );
}
