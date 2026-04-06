import { useMemo, useState } from "react";
import OrbScene from "../components/OrbScene";
import {
  shaderUniformDefaults,
  type ShaderUniformControls,
} from "../lib/shaderUniformDefaults";
import { VOICE_GRID_SPECS } from "../lib/voiceGridConfig";
import { getVoicePromptHint } from "../lib/voicePromptHint";

const toneSpec = VOICE_GRID_SPECS.tone;

const shaderUniforms = {
  ...shaderUniformDefaults,
} as ShaderUniformControls;

export default function VoiceStudioPage() {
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

  const g = toneSpec.grid;

  return (
    <div className="app app--stacked voice-studio-page">
      <div className="orb-view-frame">
        <span
          className="orb-view-frame__label orb-view-frame__label--v-top"
          aria-hidden
        >
          {g.top}
        </span>
        <span
          className="orb-view-frame__label orb-view-frame__label--v-bottom"
          aria-hidden
        >
          {g.bottom}
        </span>
        <span
          className="orb-view-frame__label orb-view-frame__label--h-left"
          aria-hidden
        >
          {g.left}
        </span>
        <span
          className="orb-view-frame__label orb-view-frame__label--h-right"
          aria-hidden
        >
          {g.right}
        </span>
        <OrbScene pad={pad} onPadChange={setPad} shaderUniforms={shaderUniforms} />
      </div>
      <aside
        className="voice-lab__prompt voice-studio-page__prompt"
        aria-live="polite"
        aria-atomic="true"
        aria-label="Generated voice prompt"
      >
        <p className="voice-lab__prompt-text">{promptHint}</p>
      </aside>
    </div>
  );
}
