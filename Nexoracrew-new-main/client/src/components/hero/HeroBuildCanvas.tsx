import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';

interface NodePoint {
  start: [number, number, number];
  target: [number, number, number];
  color: string;
}

const BUILD_NODES: NodePoint[] = [
  // Central NexoraCrew mark vertices (triangle + core relay)
  { start: [-3.4, 2.2, -1.2], target: [-0.9, 0.9, 0], color: '#3B82F6' },
  { start: [3.2, 2.4, -0.8], target: [0.9, 0.9, 0], color: '#7C3AED' },
  { start: [0.2, -2.8, 1.1], target: [0, -0.95, 0], color: '#F4F6FB' },
  // Architectural relay ring
  { start: [-4.2, -1.4, -1.6], target: [-2.1, -0.2, -0.3], color: '#2563EB' },
  { start: [4.0, -1.8, -1.4], target: [2.1, -0.2, -0.3], color: '#3B82F6' },
  { start: [-2.4, 3.0, -1.5], target: [-1.7, 1.5, -0.4], color: '#2563EB' },
  { start: [2.8, -3.1, -1.2], target: [1.5, -1.5, -0.4], color: '#7C3AED' },
  { start: [0.1, 3.3, -1.4], target: [0, 1.85, -0.2], color: '#3B82F6' },
];

const EDGES: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [1, 2],
  [0, 3],
  [3, 2],
  [1, 4],
  [4, 2],
  [0, 5],
  [5, 7],
  [7, 1],
  [4, 6],
  [6, 2],
];

const BuildField: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0);
  const nodeRefs = useRef<Array<THREE.Mesh | null>>([]);

  const initialVectors = useMemo(() => BUILD_NODES.map((n) => new THREE.Vector3(...n.start)), []);
  const targetVectors = useMemo(() => BUILD_NODES.map((n) => new THREE.Vector3(...n.target)), []);

  useFrame((state, delta) => {
    progressRef.current = Math.min(1, progressRef.current + delta * 0.45);
    const eased = 1 - Math.pow(1 - progressRef.current, 3);

    nodeRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.position.lerpVectors(initialVectors[idx], targetVectors[idx], eased);
    });

    if (groupRef.current) {
      const targetRotY = state.pointer.x * 0.18;
      const targetRotX = -state.pointer.y * 0.12;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        0.05
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        0.05
      );
    }
  });

  return (
    <group ref={groupRef} position={[1.35, 0.1, 0]}>
      {BUILD_NODES.map((node, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            nodeRefs.current[idx] = el;
          }}
          position={node.start}
        >
          <sphereGeometry args={[idx < 3 ? 0.095 : 0.065, 16, 16]} />
          <meshBasicMaterial color={node.color} />
        </mesh>
      ))}
      {EDGES.map(([a, b], idx) => (
        <Line
          key={idx}
          points={[BUILD_NODES[a].target, BUILD_NODES[b].target]}
          color={idx < 3 ? '#3B82F6' : '#1E3A8A'}
          lineWidth={idx < 3 ? 1.8 : 1}
          transparent
          opacity={idx < 3 ? 0.72 : 0.35}
        />
      ))}
    </group>
  );
};

const HeroBuildCanvas: React.FC = () => {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5.4], fov: 46 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      >
        <BuildField />
      </Canvas>
    </div>
  );
};

export default HeroBuildCanvas;
