import { useState } from "react";
import OrbScene from "./components/OrbScene";
import {
  shaderUniformDefaults,
  type ShaderUniformControls,
} from "./lib/shaderUniformDefaults";

const shaderUniforms = {
  ...shaderUniformDefaults,
} as ShaderUniformControls;

export default function App() {
  const [texture, setTexture] = useState(0.35);

  return (
    <div className="app">
      <OrbScene
        texture={texture}
        onTextureChange={setTexture}
        shaderUniforms={shaderUniforms}
      />
    </div>
  );
}
