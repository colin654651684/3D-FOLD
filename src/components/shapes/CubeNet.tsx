import React from 'react';
import * as THREE from 'three';
import { Face } from './Faces';

export function CubeNet({ progress, color = "#f97316" }: { progress: number, color?: string }) {
  const foldAngle = (1 - progress) * (Math.PI / 2);

  const base = new THREE.Color(color);
  const hsl = { h: 0, s: 0, l: 0 };
  base.getHSL(hsl);
  const c = (i: number) => {
    const temp = new THREE.Color();
    const lShift = ((i % 4) - 1.5) * 0.04;
    temp.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l + lShift)));
    return temp.getStyle();
  };

  return (
    <group>
      {/* Bottom Face */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial color={c(0)} side={THREE.DoubleSide} />
      </mesh>

      {/* Front */}
      <group position={[0, 0, 0.5]} rotation={[0, 0, 0]}>
        <group rotation={[-foldAngle, 0, 0]}>
          <Face color={c(1)} />
        </group>
      </group>

      {/* Back */}
      <group position={[0, 0, -0.5]} rotation={[0, Math.PI, 0]}>
        <group rotation={[-foldAngle, 0, 0]}>
          <Face color={c(2)}>
            {/* Top */}
            <group position={[0, 0, 1]}>
              <group rotation={[-foldAngle, 0, 0]}>
                <Face color={c(3)} />
              </group>
            </group>
          </Face>
        </group>
      </group>

      {/* Left */}
      <group position={[-0.5, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <group rotation={[-foldAngle, 0, 0]}>
          <Face color={c(4)} />
        </group>
      </group>

      {/* Right */}
      <group position={[0.5, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <group rotation={[-foldAngle, 0, 0]}>
          <Face color={c(5)} />
        </group>
      </group>
    </group>
  );
}
