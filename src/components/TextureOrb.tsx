import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import vertexShader from "../shaders/orb.vert.glsl";
import fragmentShader from "../shaders/orb.frag.glsl";
import {
  shaderUniformDefaults,
  type ShaderUniformControls,
} from "../lib/shaderUniformDefaults";

interface TextureOrbProps {
  /** Smooth→Gritty (left→right), same as grid x */
  smoothPadX: React.MutableRefObject<number>;
  /** Sharp→Deep (top→bottom), same as grid y */
  smoothPadY: React.MutableRefObject<number>;
  shaderUniforms: ShaderUniformControls;
}

export default function TextureOrb({
  smoothPadX,
  smoothPadY,
  shaderUniforms,
}: TextureOrbProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const d = shaderUniformDefaults;

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uTexture: { value: 0.35 },
      uPadY: { value: 0.5 },
      uPatchScaleMul: { value: d.patchScaleMul },
      uDriftMul: { value: d.driftMul },
      uWarpMul: { value: d.warpMul },
      uContrastMul: { value: d.contrastMul },
      uPaletteRange: { value: d.paletteRange },
      uRimStrength: { value: d.rimStrength },
      uFresnelStrength: { value: d.fresnelStrength },
      uGrainMul: { value: d.grainMul },
      uExposureGamma: { value: d.exposureGamma },
      uExposureMul: { value: d.exposureMul },
    }),
    []
  );

  useFrame((_, delta) => {
    const mat = materialRef.current;
    if (!mat) return;
    const u = mat.uniforms;
    const s = shaderUniforms;
    const def = d;

    u.uTime.value += delta * (s.timeScale ?? def.timeScale);
    u.uTexture.value = smoothPadX.current;
    u.uPadY.value = smoothPadY.current;
    u.uPatchScaleMul.value = s.patchScaleMul ?? def.patchScaleMul;
    u.uDriftMul.value = s.driftMul ?? def.driftMul;
    u.uWarpMul.value = s.warpMul ?? def.warpMul;
    u.uContrastMul.value = s.contrastMul ?? def.contrastMul;
    u.uPaletteRange.value = s.paletteRange ?? def.paletteRange;
    u.uRimStrength.value = s.rimStrength ?? def.rimStrength;
    u.uFresnelStrength.value = s.fresnelStrength ?? def.fresnelStrength;
    u.uGrainMul.value = s.grainMul ?? def.grainMul;
    u.uExposureGamma.value = s.exposureGamma ?? def.exposureGamma;
    u.uExposureMul.value = s.exposureMul ?? def.exposureMul;
  });

  return (
    <mesh>
      <sphereGeometry args={[0.82, 128, 128]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  );
}
