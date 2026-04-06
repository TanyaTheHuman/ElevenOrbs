import { useCallback, useId, type KeyboardEvent } from "react";

export interface SegmentItem<T extends string> {
  id: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  value: T;
  onChange: (next: T) => void;
  segments: readonly SegmentItem<T>[];
  ariaLabel: string;
}

export default function SegmentedControl<T extends string>({
  value,
  onChange,
  segments,
  ariaLabel,
}: SegmentedControlProps<T>) {
  const baseId = useId();

  const onSegmentKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const dir = e.key === "ArrowRight" ? 1 : -1;
      const next = (index + dir + segments.length) % segments.length;
      onChange(segments[next].id);
      requestAnimationFrame(() => {
        document.getElementById(`${baseId}-${segments[next].id}`)?.focus();
      });
    },
    [baseId, onChange, segments]
  );

  return (
    <div className="segmented" role="tablist" aria-label={ariaLabel}>
      <div className="segmented__track">
        {segments.map((seg, index) => {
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
