import React from 'react';
import * as THREE from 'three';
import { TriangleFace } from './Faces';

export function TriangularPrismNet({ progress, color = "#ec4899" }: { progress: number, color?: string }) {
  const foldAngle = (1 - progress) * (Math.PI * 2 / 3); // 120 degrees
  const capFoldAngle = (1 - progress) * (Math.PI / 2); // 90 degrees

  const width = 1;
  const length = 1.5;
  const height = Math.sqrt(3) / 2 * width;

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
      {/* Central Rectangular Face */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial color={c(0)} side={THREE.DoubleSide} />
      </mesh>

      {/* Right Rectangular Face */}
      <group position={[width / 2, 0, 0]} rotation={[0, 0, foldAngle]}>
        <group position={[width / 2, 0, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[width, length]} />
            <meshStandardMaterial color={c(1)} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>

      {/* Left Rectangular Face */}
      <group position={[-width / 2, 0, 0]} rotation={[0, 0, -foldAngle]}>
        <group position={[-width / 2, 0, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[width, length]} />
            <meshStandardMaterial color={c(2)} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>

      {/* Top Triangle Cap */}
      <group position={[0, 0, -length / 2]} rotation={[0, Math.PI, 0]}>
        <group rotation={[-capFoldAngle, 0, 0]}>
          <TriangleFace width={width} height={height} color={c(3)} />
        </group>
      </group>

      {/* Bottom Triangle Cap */}
      <group position={[0, 0, length / 2]} rotation={[0, 0, 0]}>
        <group rotation={[-capFoldAngle, 0, 0]}>
          <TriangleFace width={width} height={height} color={c(4)} />
        </group>
      </group>
    </group>
  );
}
