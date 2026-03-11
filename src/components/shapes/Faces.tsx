import React, { useMemo } from 'react';
import * as THREE from 'three';

export function Face({ width = 1, length = 1, color = "orange", children }: any) {
  return (
    <group>
      <mesh position={[0, 0, length / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
      {children}
    </group>
  );
}

export function TriangleFace({ width = 1, height = 1, color = "#3b82f6", children }: any) {
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const vertices = new Float32Array([
      -width / 2, 0, 0,
       width / 2, 0, 0,
       0, 0, height
    ]);
    geo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geo.computeVertexNormals();
    return geo;
  }, [width, height]);

  return (
    <group>
      <mesh geometry={geometry}>
        <meshStandardMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
      {children}
    </group>
  );
}

export function RegularPolygonFace({ sides = 6, sideLength = 1, color = "#10b981", children }: any) {
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const vertices = [];
    const indices = [];
    
    const angleStep = (Math.PI * 2) / sides;
    const radius = sideLength / (2 * Math.sin(Math.PI / sides));
    const apothem = sideLength / (2 * Math.tan(Math.PI / sides));
    
    // Center vertex
    vertices.push(0, 0, apothem);
    
    for (let i = 0; i < sides; i++) {
      const angle = -Math.PI/2 - angleStep/2 + i * angleStep;
      vertices.push(
        radius * Math.cos(angle),
        0,
        apothem + radius * Math.sin(angle)
      );
    }
    
    for (let i = 1; i <= sides; i++) {
      indices.push(0, i, i === sides ? 1 : i + 1);
    }
    
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vertices), 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, [sides, sideLength]);

  return (
    <group>
      <mesh geometry={geometry}>
        <meshStandardMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
      {children}
    </group>
  );
}
