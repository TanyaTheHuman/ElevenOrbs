import { Canvas, useFrame } from "@react-three/fiber";
import {
  EffectComposer,
  Bloom,
  Vignette,
  ToneMapping,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import TextureOrb from "./TextureOrb";
import PitchToneOrb from "./PitchToneOrb";
import EnergyOrb from "./EnergyOrb";
import { useTextureControl } from "../lib/useTextureControl";
import type { ActiveOrb } from "../lib/activeOrb";
import type { ShaderUniformControls } from "../lib/shaderUniformDefaults";

interface OrbSceneProps {
  mode: ActiveOrb;
  texture: number;
  onTextureChange: (v: number) => void;
  shaderUniforms: ShaderUniformControls;
}

function SceneContents({
  mode,
  smoothTexture,
  tick,
  shaderUniforms,
}: {
  mode: ActiveOrb;
  smoothTexture: React.MutableRefObject<number>;
  tick: (delta: number) => void;
  shaderUniforms: ShaderUniformControls;
}) {
  useFrame((_, delta) => {
    tick(delta);
  });

  return (
    <>
      {mode === "texture" && (
        <TextureOrb
          smoothTexture={smoothTexture}
          shaderUniforms={shaderUniforms}
        />
      )}
      {mode === "pitch" && <PitchToneOrb smoothParam={smoothTexture} />}
      {mode === "energy" && <EnergyOrb smoothParam={smoothTexture} />}

      <EffectComposer multisampling={0}>
        <Bloom
          intensity={0.12}
          luminanceThreshold={0.88}
          luminanceSmoothing={0.94}
          mipmapBlur
        />
        <Vignette eskil={false} offset={0.2} darkness={0.35} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
}

export default function OrbScene({
  mode,
  texture,
  onTextureChange,
  shaderUniforms,
}: OrbSceneProps) {
  const { smoothTexture, tick, onPointerDown, onPointerMove, onPointerUp } =
    useTextureControl({ texture, onTextureChange });

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* Pointer handlers must live on <Canvas> — R3F owns the inner canvas; parent div often never receives usable pointer events */}
      <Canvas
        camera={{ position: [0, 0, 3.6], fov: 42 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          toneMapping: 0,
        }}
        dpr={[1, 2]}
        style={{
          width: "100%",
          height: "100%",
          cursor: "grab",
          touchAction: "none",
        }}
        onPointerDown={(e) => {
          e.currentTarget.style.cursor = "grabbing";
          e.currentTarget.setPointerCapture(e.pointerId);
          onPointerDown(e);
        }}
        onPointerMove={(e) => onPointerMove(e)}
        onPointerUp={(e) => {
          e.currentTarget.style.cursor = "grab";
          onPointerUp();
        }}
        onPointerCancel={(e) => {
          e.currentTarget.style.cursor = "grab";
          onPointerUp();
        }}
      >
        <color attach="background" args={["#f2efe9"]} />
        <SceneContents
          mode={mode}
          smoothTexture={smoothTexture}
          tick={tick}
          shaderUniforms={shaderUniforms}
        />
      </Canvas>
    </div>
  );
}
