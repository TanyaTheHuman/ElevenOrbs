interface SegmentedControlProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  segments: { id: T; label: string }[];
  ariaLabel: string;
}

export default function SegmentedControl<T extends string>({
  value,
  onChange,
  segments,
  ariaLabel,
}: SegmentedControlProps<T>) {
  return (
    <div className="segmented" role="tablist" aria-label={ariaLabel}>
      <div className="segmented__track">
        {segments.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={value === s.id}
            className={
              "segmented__segment" +
              (value === s.id ? " segmented__segment--active" : "")
            }
            onClick={() => onChange(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
