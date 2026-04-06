import type { SliderSpec } from "../lib/voiceGridConfig";

interface VoiceGridSlidersProps {
  title?: string;
  sliders: SliderSpec[];
  values: Record<string, number>;
  onChange: (key: string, value: number) => void;
}

export default function VoiceGridSliders({
  title = "Fine-tuning",
  sliders,
  values,
  onChange,
}: VoiceGridSlidersProps) {
  return (
    <section className="voice-sliders" aria-label={title}>
      <h2 className="voice-sliders__title">{title}</h2>
      <ul className="voice-sliders__list">
        {sliders.map((s) => (
          <li key={s.key} className="voice-sliders__row">
            <span className="voice-sliders__end">{s.left}</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={values[s.key] ?? 0.5}
              onChange={(e) => onChange(s.key, Number(e.target.value))}
              className="voice-sliders__input"
              aria-label={`${s.left} to ${s.right}`}
            />
            <span className="voice-sliders__end">{s.right}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
