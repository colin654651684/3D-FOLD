import React, { Suspense, useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { CubeNet } from './shapes/CubeNet';
import { PyramidNet } from './shapes/PyramidNet';
import { TetrahedronNet } from './shapes/TetrahedronNet';
import { TriangularPrismNet } from './shapes/TriangularPrismNet';
import { HexagonalPrismNet } from './shapes/HexagonalPrismNet';
import { CylinderNet } from './shapes/CylinderNet';

export type ShapeType = 'cube' | 'pyramid' | 'tetrahedron' | 'triangular-prism' | 'hexagonal-prism' | 'cylinder';

interface SceneProps {
  shape: ShapeType;
  progress: number;
  interactionMode?: 'view' | 'anchor' | 'paint';
  paintColor?: string;
  paintedFaces?: Record<string, string>;
  onPaintFace?: (uuid: string, color: string) => void;
}

function ShapeWrapper({ shape, progress, interactionMode = 'view', paintColor = '#ef4444', paintedFaces = {}, onPaintFace }: SceneProps) {
  const containerRef = useRef<THREE.Group>(null);
  const shapeRootRef = useRef<THREE.Group>(null);
  const [selectedMeshUuid, setSelectedMeshUuid] = useState<string | null>(null);
  const anchorMatrixRef = useRef<THREE.Matrix4 | null>(null);

  // Reset selection when shape changes
  useEffect(() => {
    setSelectedMeshUuid(null);
    anchorMatrixRef.current = null;
    if (containerRef.current) {
      containerRef.current.matrix.identity();
      containerRef.current.matrixWorldNeedsUpdate = true;
    }
  }, [shape]);

  // Disable auto update for the container so we can manually set its matrix
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.matrixAutoUpdate = false;
    }
  }, []);

  // Handle exiting interactive modes
  useEffect(() => {
    if (interactionMode === 'view' && shapeRootRef.current) {
      document.body.style.cursor = 'auto';
      shapeRootRef.current.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material) {
          const mat = child.material as THREE.MeshStandardMaterial;
          if (mat.emissive) {
            mat.emissive.set('#000000');
            mat.emissiveIntensity = 0;
          }
        }
      });
    }
  }, [interactionMode]);

  // Handle selection highlight and painted faces
  useEffect(() => {
    if (shapeRootRef.current) {
      shapeRootRef.current.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material) {
          const mat = child.material as THREE.MeshStandardMaterial;
          
          // Save original color if not saved
          if (mat.userData.originalColor === undefined || isNaN(mat.userData.originalColor)) {
            mat.userData.originalColor = mat.color.getHex();
          }

          // Apply paint
          if (paintedFaces && paintedFaces[child.uuid]) {
            try {
              mat.color.set(paintedFaces[child.uuid]);
            } catch (e) {
              console.error("Invalid paint color", e);
            }
          } else {
            if (!isNaN(mat.userData.originalColor)) {
              mat.color.setHex(mat.userData.originalColor);
            }
          }

          // Apply emissive for anchor selection
          if (mat.emissive) {
            if (interactionMode === 'anchor' && child.uuid === selectedMeshUuid) {
              mat.emissive.set('#10b981');
              mat.emissiveIntensity = 0.4;
            } else {
              mat.emissive.set('#000000');
              mat.emissiveIntensity = 0;
            }
          }
        }
      });
    }
  }, [selectedMeshUuid, paintedFaces, interactionMode, shape]);

  // Keep the selected face anchored
  useFrame(() => {
    if (!containerRef.current || !shapeRootRef.current) return;
    
    if (!selectedMeshUuid || !anchorMatrixRef.current) {
      // If nothing is selected, just keep it at origin
      containerRef.current.matrix.identity();
      containerRef.current.matrixWorldNeedsUpdate = true;
      return;
    }

    const selectedMesh = shapeRootRef.current.getObjectByProperty('uuid', selectedMeshUuid);
    if (!selectedMesh) {
      return;
    }

    // Temporarily reset container to identity to compute the local matrix of the selected mesh
    containerRef.current.matrix.identity();
    containerRef.current.updateMatrixWorld(true);

    // Now selectedMesh.matrixWorld is its local matrix relative to the container
    const localMatrix = selectedMesh.matrixWorld.clone();

    // Safety check to prevent singular matrix inversion (which causes NaN and makes the shape disappear)
    if (Math.abs(localMatrix.determinant()) < 1e-6) {
      return;
    }

    // We want: ContainerMatrix * LocalMatrix = AnchorMatrix
    // Therefore: ContainerMatrix = AnchorMatrix * LocalMatrix^-1
    const localMatrixInv = localMatrix.invert();
    const newContainerMatrix = anchorMatrixRef.current.clone().multiply(localMatrixInv);

    // Safety check for the new container matrix
    if (isNaN(newContainerMatrix.elements[0])) {
      return;
    }

    containerRef.current.matrix.copy(newContainerMatrix);
    containerRef.current.matrixWorldNeedsUpdate = true;
  });

  return (
    <group ref={containerRef}>
      <group 
        ref={shapeRootRef}
        onClick={(e) => {
          if (interactionMode === 'anchor') {
            e.stopPropagation();
            setSelectedMeshUuid(e.object.uuid);
            // Record the current world matrix of the clicked face as the anchor
            if (e.object.matrixWorld) {
              anchorMatrixRef.current = e.object.matrixWorld.clone();
            }
          } else if (interactionMode === 'paint') {
            e.stopPropagation();
            if (onPaintFace && paintColor) {
              onPaintFace(e.object.uuid, paintColor);
            }
          }
        }}
        onPointerOver={(e) => {
          if (interactionMode === 'anchor' || interactionMode === 'paint') {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
            if (e.object instanceof THREE.Mesh && e.object.material) {
              const mat = e.object.material as THREE.MeshStandardMaterial;
              if (mat.emissive) {
                if (interactionMode === 'anchor' && e.object.uuid !== selectedMeshUuid) {
                  mat.emissive.set('#6366f1');
                  mat.emissiveIntensity = 0.3;
                } else if (interactionMode === 'paint' && paintColor) {
                  try {
                    mat.emissive.set(paintColor);
                    mat.emissiveIntensity = 0.4;
                  } catch (err) {
                    console.error("Invalid emissive color", err);
                  }
                }
              }
            }
          }
        }}
        onPointerOut={(e) => {
          if (interactionMode === 'anchor' || interactionMode === 'paint') {
            e.stopPropagation();
            document.body.style.cursor = 'auto';
            if (e.object instanceof THREE.Mesh && e.object.material) {
              const mat = e.object.material as THREE.MeshStandardMaterial;
              if (mat.emissive) {
                if (interactionMode === 'anchor' && e.object.uuid !== selectedMeshUuid) {
                  mat.emissive.set('#000000');
                  mat.emissiveIntensity = 0;
                } else if (interactionMode === 'paint') {
                  mat.emissive.set('#000000');
                  mat.emissiveIntensity = 0;
                }
              }
            }
          }
        }}
      >
        {shape === 'cube' && <CubeNet progress={progress} />}
        {shape === 'pyramid' && <PyramidNet progress={progress} />}
        {shape === 'tetrahedron' && <TetrahedronNet progress={progress} />}
        {shape === 'triangular-prism' && <TriangularPrismNet progress={progress} />}
        {shape === 'hexagonal-prism' && <HexagonalPrismNet progress={progress} />}
        {shape === 'cylinder' && <CylinderNet progress={progress} />}
      </group>
    </group>
  );
}

export function Scene({ shape, progress, interactionMode = 'view', paintColor, paintedFaces, onPaintFace }: SceneProps) {
  return (
    <Canvas camera={{ position: [2.5, 2.5, 2.5], fov: 45 }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      
      <Suspense fallback={null}>
        <ShapeWrapper 
          shape={shape} 
          progress={progress} 
          interactionMode={interactionMode}
          paintColor={paintColor}
          paintedFaces={paintedFaces}
          onPaintFace={onPaintFace}
        />
        
        <ContactShadows position={[0, -0.01, 0]} opacity={0.4} scale={10} blur={2} far={4} />
        <Environment preset="city" />
      </Suspense>
      
      <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI} />
    </Canvas>
  );
}
