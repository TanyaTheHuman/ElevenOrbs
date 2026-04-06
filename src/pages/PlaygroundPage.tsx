import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import QuadGridPad from "../components/QuadGridPad";
import SegmentedControl from "../components/SegmentedControl";
import VoiceGridSliders from "../components/VoiceGridSliders";
import {
  VOICE_GRID_SPECS,
  VOICE_LAB_SEGMENTS,
  createInitialVoiceLabState,
  type VoiceLabPanel,
} from "../lib/voiceGridConfig";
import { getVoicePromptHint } from "../lib/voicePromptHint";

export default function PlaygroundPage() {
  const initial = useMemo(() => createInitialVoiceLabState(), []);
  const [panel, setPanel] = useState<VoiceLabPanel>("tone");
  const [pads, setPads] = useState(initial.pads);
  const [sliders, setSliders] = useState(initial.sliders);

  const spec = VOICE_GRID_SPECS[panel];

  const promptHint = useMemo(
    () =>
      getVoicePromptHint(panel, pads[panel], sliders[panel]),
    [panel, pads, sliders]
  );

  const setPad = (next: { x: number; y: number }) => {
    setPads((p) => ({ ...p, [panel]: next }));
  };

  const setSlider = (key: string, value: number) => {
    setSliders((s) => ({
      ...s,
      [panel]: { ...s[panel], [key]: value },
    }));
  };

  const gridTitle =
    panel === "tone"
      ? "Tone — physical instrument"
      : panel === "delivery"
        ? "Delivery — how the voice is used"
        : "Personality — social vibe";

  return (
    <div className="voice-lab">
      <Link className="page-nav page-nav--corner voice-lab__back" to="/">
        ← Voice Studio
      </Link>

      <div className="voice-lab__inner">
        <header className="voice-lab__header">
          <h1 className="voice-lab__h1">Voice characteristics</h1>
          <p className="voice-lab__lede">
            Drag the dot in each grid. Switch categories to explore tone,
            delivery, and personality.
          </p>
          <SegmentedControl<VoiceLabPanel>
            value={panel}
            onChange={setPanel}
            segments={VOICE_LAB_SEGMENTS}
            ariaLabel="Characteristic category"
          />
        </header>

        <section className="voice-lab__section" aria-labelledby="grid-heading">
          <h2 id="grid-heading" className="voice-lab__h2">
            {gridTitle}
          </h2>
          <QuadGridPad
            spec={spec.grid}
            x={pads[panel].x}
            y={pads[panel].y}
            onChange={setPad}
            ariaLabel={`${panel} grid`}
            toneLinework={panel === "tone"}
          />
          <div
            className="voice-lab__prompt-box"
            aria-live="polite"
            aria-atomic="true"
            aria-label="Voice prompt"
          >
            <p className="voice-lab__prompt-text">{promptHint}</p>
          </div>
        </section>

        <VoiceGridSliders
          sliders={spec.sliders}
          values={sliders[panel]}
          onChange={setSlider}
        />
      </div>
    </div>
  );
}
