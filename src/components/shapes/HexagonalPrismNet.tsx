import React from 'react';
import * as THREE from 'three';
import { RegularPolygonFace } from './Faces';

export function HexagonalPrismNet({ progress, color = "#8b5cf6" }: { progress: number, color?: string }) {
  const foldAngle = (1 - progress) * (Math.PI / 3); // 60 degrees
  const capFoldAngle = (1 - progress) * (Math.PI / 2); // 90 degrees

  const width = 0.6;
  const length = 1.5;

  const base = new THREE.Color(color);
  const hsl = { h: 0, s: 0, l: 0 };
  base.getHSL(hsl);
  const c = (i: number) => {
    const temp = new THREE.Color();
    const lShift = ((i % 4) - 1.5) * 0.04;
    temp.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l + lShift)));
    return temp.getStyle();
  };

  const renderRectChain = (count: number, direction: 1 | -1, startIndex: number): React.ReactNode => {
    if (count === 0) return null;
    return (
      <group position={[direction * width / 2, 0, 0]} rotation={[0, 0, direction * foldAngle]}>
        <group position={[direction * width / 2, 0, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[width, length]} />
            <meshStandardMaterial color={c(startIndex)} side={THREE.DoubleSide} />
          </mesh>
          {renderRectChain(count - 1, direction, startIndex + 1)}
        </group>
      </group>
    );
  };

  return (
    <group>
      {/* Central Rectangular Face */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial color={c(0)} side={THREE.DoubleSide} />
      </mesh>

      {/* Right Rectangular Faces (3) */}
      {renderRectChain(3, 1, 1)}

      {/* Left Rectangular Faces (2) */}
      {renderRectChain(2, -1, 4)}

      {/* Top Hexagon Cap */}
      <group position={[0, 0, -length / 2]} rotation={[0, Math.PI, 0]}>
        <group rotation={[-capFoldAngle, 0, 0]}>
          <RegularPolygonFace sides={6} sideLength={width} color={c(6)} />
        </group>
      </group>

      {/* Bottom Hexagon Cap */}
      <group position={[0, 0, length / 2]} rotation={[0, 0, 0]}>
        <group rotation={[-capFoldAngle, 0, 0]}>
          <RegularPolygonFace sides={6} sideLength={width} color={c(7)} />
        </group>
      </group>
    </group>
  );
}
