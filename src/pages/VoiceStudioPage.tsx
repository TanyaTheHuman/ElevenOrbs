import { useState } from "react";
import { Link } from "react-router-dom";
import OrbScene from "../components/OrbScene";
import {
  shaderUniformDefaults,
  type ShaderUniformControls,
} from "../lib/shaderUniformDefaults";

const shaderUniforms = {
  ...shaderUniformDefaults,
} as ShaderUniformControls;

export default function VoiceStudioPage() {
  const [texture, setTexture] = useState(0.35);

  return (
    <div className="app app--stacked">
      <Link className="page-nav page-nav--corner" to="/lab">
        Tone grid
      </Link>
      <div className="app__viewport">
        <OrbScene
          mode="pitch"
          texture={texture}
          onTextureChange={setTexture}
          shaderUniforms={shaderUniforms}
        />
      </div>
    </div>
  );
}
