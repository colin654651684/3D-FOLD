import React, { useMemo } from 'react';
import * as THREE from 'three';
import { TriangleFace } from './Faces';

function BaseTriangle({ color = "#10b981" }: { color?: string }) {
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const d = Math.sqrt(3) / 6;
    const vertices = new Float32Array([
      0, 0, -d * 2, // Top
      -0.5, 0, d,   // Bottom Left
      0.5, 0, d     // Bottom Right
    ]);
    geo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={color} side={THREE.DoubleSide} />
    </mesh>
  );
}

export function TetrahedronNet({ progress, color = "#10b981" }: { progress: number, color?: string }) {
  const maxAngle = Math.acos(-1 / 3);
  const foldAngle = (1 - progress) * maxAngle;
  const d = Math.sqrt(3) / 6;
  const height = Math.sqrt(3) / 2;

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
      <BaseTriangle color={c(0)} />

      {/* Bottom Hinge */}
      <group position={[0, 0, d]} rotation={[0, 0, 0]}>
        <group rotation={[-foldAngle, 0, 0]}>
          <TriangleFace width={1} height={height} color={c(1)} />
        </group>
      </group>

      {/* Left Hinge */}
      <group position={[-0.25, 0, -d/2]} rotation={[0, -2 * Math.PI / 3, 0]}>
        <group rotation={[-foldAngle, 0, 0]}>
          <TriangleFace width={1} height={height} color={c(2)} />
        </group>
      </group>

      {/* Right Hinge */}
      <group position={[0.25, 0, -d/2]} rotation={[0, 2 * Math.PI / 3, 0]}>
        <group rotation={[-foldAngle, 0, 0]}>
          <TriangleFace width={1} height={height} color={c(3)} />
        </group>
      </group>
    </group>
  );
}
