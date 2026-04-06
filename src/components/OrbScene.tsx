import { Canvas, useFrame } from "@react-three/fiber";
import {
  EffectComposer,
  Bloom,
  Vignette,
  ToneMapping,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import TextureOrb from "./TextureOrb";
import { useOrbPadControl } from "../lib/useOrbPadControl";
import type { ShaderUniformControls } from "../lib/shaderUniformDefaults";

interface OrbSceneProps {
  pad: { x: number; y: number };
  onPadChange: (next: { x: number; y: number }) => void;
  shaderUniforms: ShaderUniformControls;
}

function SceneContents({
  smoothPadX,
  smoothPadY,
  tick,
  shaderUniforms,
}: {
  smoothPadX: React.MutableRefObject<number>;
  smoothPadY: React.MutableRefObject<number>;
  tick: (delta: number) => void;
  shaderUniforms: ShaderUniformControls;
}) {
  useFrame((_, delta) => {
    tick(delta);
  });

  return (
    <>
      <TextureOrb
        smoothPadX={smoothPadX}
        smoothPadY={smoothPadY}
        shaderUniforms={shaderUniforms}
      />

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
  pad,
  onPadChange,
  shaderUniforms,
}: OrbSceneProps) {
  const {
    containerRef,
    smoothPadX,
    smoothPadY,
    tick,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  } = useOrbPadControl({ pad, onPadChange });

  return (
    <div ref={containerRef} style={{ position: "absolute", inset: 0 }}>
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
          smoothPadX={smoothPadX}
          smoothPadY={smoothPadY}
          tick={tick}
          shaderUniforms={shaderUniforms}
        />
      </Canvas>
    </div>
  );
}
