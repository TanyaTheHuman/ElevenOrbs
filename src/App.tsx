import { useState } from "react";
import OrbScene from "./components/OrbScene";
import SegmentedControl from "./components/SegmentedControl";
import type { ActiveOrb } from "./lib/activeOrb";
import {
  shaderUniformDefaults,
  type ShaderUniformControls,
} from "./lib/shaderUniformDefaults";

const shaderUniforms = {
  ...shaderUniformDefaults,
} as ShaderUniformControls;

export default function App() {
  const [activeOrb, setActiveOrb] = useState<ActiveOrb>("texture");
  const [texture, setTexture] = useState(0.35);

  return (
    <div className="app app--stacked">
      <header className="app__header">
        <SegmentedControl value={activeOrb} onChange={setActiveOrb} />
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
