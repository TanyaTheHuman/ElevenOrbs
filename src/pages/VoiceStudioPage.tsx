import { useState } from "react";
import { Link } from "react-router-dom";
import OrbScene from "../components/OrbScene";
import SegmentedControl from "../components/SegmentedControl";
import { ORB_SEGMENTS, type ActiveOrb } from "../lib/activeOrb";
import {
  shaderUniformDefaults,
  type ShaderUniformControls,
} from "../lib/shaderUniformDefaults";

const shaderUniforms = {
  ...shaderUniformDefaults,
} as ShaderUniformControls;

export default function VoiceStudioPage() {
  const [activeOrb, setActiveOrb] = useState<ActiveOrb>("texture");
  const [texture, setTexture] = useState(0.35);

  return (
    <div className="app app--stacked">
      <Link className="page-nav page-nav--corner" to="/lab">
        Voice grids
      </Link>
      <header className="app__header">
        <SegmentedControl<ActiveOrb>
          value={activeOrb}
          onChange={setActiveOrb}
          segments={ORB_SEGMENTS}
          ariaLabel="Voice feature"
        />
      </header>
      <div className="app__viewport">
        <OrbScene
          mode={activeOrb}
          texture={texture}
          onTextureChange={setTexture}
          shaderUniforms={shaderUniforms}
        />
      </div>
    </div>
  );
}
