import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import vertexShader from "../shaders/energy.vert.glsl";
import fragmentShader from "../shaders/energy.frag.glsl";

interface EnergyOrbProps {
  smoothParam: React.MutableRefObject<number>;
}

export default function EnergyOrb({ smoothParam }: EnergyOrbProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uParam: { value: 0.35 },
    }),
    []
  );

  useFrame((_, delta) => {
    const mat = materialRef.current;
    if (!mat) return;
    mat.uniforms.uTime.value += delta;
    mat.uniforms.uParam.value = smoothParam.current;
  });

  return (
    <mesh key="energy">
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
