import { useCallback, useId, type KeyboardEvent } from "react";
import type { ActiveOrb } from "../lib/activeOrb";
import { ORB_SEGMENTS } from "../lib/activeOrb";

interface SegmentedControlProps {
  value: ActiveOrb;
  onChange: (next: ActiveOrb) => void;
}

export default function SegmentedControl({ value, onChange }: SegmentedControlProps) {
  const baseId = useId();

  const onSegmentKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const dir = e.key === "ArrowRight" ? 1 : -1;
      const next =
        (index + dir + ORB_SEGMENTS.length) % ORB_SEGMENTS.length;
      onChange(ORB_SEGMENTS[next].id);
      requestAnimationFrame(() => {
        document.getElementById(`${baseId}-${ORB_SEGMENTS[next].id}`)?.focus();
      });
    },
    [baseId, onChange]
  );

  return (
    <div className="segmented" role="tablist" aria-label="Voice feature">
      <div className="segmented__track">
        {ORB_SEGMENTS.map((seg, index) => {
          const selected = value === seg.id;
          return (
            <button
              key={seg.id}
              type="button"
              id={`${baseId}-${seg.id}`}
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              className={
                selected
                  ? "segmented__segment segmented__segment--active"
                  : "segmented__segment"
              }
              onClick={() => onChange(seg.id)}
              onKeyDown={(e) => onSegmentKeyDown(e, index)}
            >
              {seg.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
