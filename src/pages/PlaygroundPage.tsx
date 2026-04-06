import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import QuadGridPad from "../components/QuadGridPad";
import { VOICE_GRID_SPECS } from "../lib/voiceGridConfig";
import { getVoicePromptHint } from "../lib/voicePromptHint";

const toneSpec = VOICE_GRID_SPECS.tone;

export default function PlaygroundPage() {
  const [pad, setPad] = useState({ x: 0.5, y: 0.5 });

  const neutralToneSliders = useMemo(() => {
    const s: Record<string, number> = {};
    for (const spec of toneSpec.sliders) {
      s[spec.key] = 0.5;
    }
    return s;
  }, []);

  const promptHint = useMemo(
    () => getVoicePromptHint("tone", pad, neutralToneSliders),
    [pad, neutralToneSliders]
  );

  return (
    <div className="voice-lab">
      <Link className="page-nav page-nav--corner voice-lab__back" to="/">
        ← Voice Studio
      </Link>

      <div className="voice-lab__inner">
        <header className="voice-lab__header">
          <h1 className="voice-lab__h1">Tone grid</h1>
          <p className="voice-lab__lede">
            Drag the dot to explore different tonal characteristics
          </p>
        </header>

        <section className="voice-lab__section" aria-label="Tone grid">
          <QuadGridPad
            spec={toneSpec.grid}
            x={pad.x}
            y={pad.y}
            onChange={setPad}
            ariaLabel="Tone grid"
            toneLinework
          />
          <aside
            className="voice-lab__prompt"
            aria-live="polite"
            aria-atomic="true"
            aria-label="Generated voice prompt"
          >
            <p className="voice-lab__prompt-text">{promptHint}</p>
          </aside>
        </section>
      </div>
    </div>
  );
}
