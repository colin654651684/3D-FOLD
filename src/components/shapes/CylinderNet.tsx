import React from 'react';
import * as THREE from 'three';
import { RegularPolygonFace } from './Faces';

export function CylinderNet({ progress, color = "#14b8a6" }: { progress: number, color?: string }) {
  const segments = 32;
  const radius = 0.6;
  const length = 1.5;
  
  const width = (2 * Math.PI * radius) / segments;
  const foldAngle = (1 - progress) * (Math.PI * 2 / segments);
  const capFoldAngle = (1 - progress) * (Math.PI / 2);

  const base = new THREE.Color(color);
  const hsl = { h: 0, s: 0, l: 0 };
  base.getHSL(hsl);
  const c = (i: number) => {
    const temp = new THREE.Color();
    const lShift = ((i % 4) - 1.5) * 0.02;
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

      {/* Right Rectangular Faces */}
      {renderRectChain(Math.floor(segments / 2), 1, 1)}

      {/* Left Rectangular Faces */}
      {renderRectChain(Math.ceil(segments / 2) - 1, -1, Math.floor(segments / 2) + 1)}

      {/* Top Circle Cap */}
      <group position={[0, 0, -length / 2]} rotation={[0, Math.PI, 0]}>
        <group rotation={[-capFoldAngle, 0, 0]}>
          <RegularPolygonFace sides={32} sideLength={width} color={c(segments + 1)} />
        </group>
      </group>

      {/* Bottom Circle Cap */}
      <group position={[0, 0, length / 2]} rotation={[0, 0, 0]}>
        <group rotation={[-capFoldAngle, 0, 0]}>
          <RegularPolygonFace sides={32} sideLength={width} color={c(segments + 2)} />
        </group>
      </group>
    </group>
  );
}
