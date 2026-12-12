import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { useTheme } from '@/context/ThemeContext';
import { prefersReducedMotion } from '@/utils/motionPreferences';

interface NodePoint {
  start: [number, number, number];
  target: [number, number, number];
  role: 'primary' | 'warm' | 'ink' | 'muted';
}

const BUILD_NODES: NodePoint[] = [
  // Central INSYRAA mark vertices (triangle + core relay)
  { start: [-1.4, 1.3, -0.8], target: [-0.85, 0.85, 0], role: 'primary' },
  { start: [1.5, 1.4, -0.6], target: [0.85, 0.85, 0], role: 'warm' },
  { start: [0.1, -1.5, 0.7], target: [0, -0.9, 0], role: 'ink' },
  // Architectural relay ring kept cleanly framed on the right viewport
  { start: [-1.8, -0.8, -1.0], target: [-1.65, -0.15, -0.25], role: 'primary' },
  { start: [1.9, -0.9, -0.9], target: [1.75, -0.15, -0.25], role: 'ink' },
  { start: [-1.3, 1.7, -1.0], target: [-1.4, 1.35, -0.35], role: 'muted' },
  { start: [1.4, -1.6, -0.8], target: [1.25, -1.25, -0.35], role: 'primary' },
  { start: [0.05, 1.85, -0.9], target: [0, 1.55, -0.2], role: 'muted' },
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

const BuildField: React.FC<{ isDark: boolean; reducedMotion: boolean }> = ({
  isDark,
  reducedMotion,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const coreCageRef = useRef<THREE.Mesh>(null);
  const outerShellRef = useRef<THREE.LineSegments>(null);
  const progressRef = useRef(reducedMotion ? 1 : 0);
  const nodeRefs = useRef<Array<THREE.Mesh | null>>([]);

  // Strictly < 200 triangles across all 8 nodes + central architectural polyhedron core
  const coreGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.062, 0), []);
  const relayGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.044, 0), []);
  const centerPrismGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.42, 0), []);
  const outerOctaSource = useMemo(() => new THREE.OctahedronGeometry(1.18, 0), []);
  const outerEdgesGeometry = useMemo(
    () => new THREE.EdgesGeometry(outerOctaSource),
    [outerOctaSource]
  );

  const materials = useMemo(() => {
    const palette = isDark
      ? { primary: '#0F76C0', warm: '#FF6B35', ink: '#E8EBF0', muted: '#6B7A8C' }
      : { primary: '#0A6F8C', warm: '#C2410C', ink: '#12212E', muted: '#475569' };

    return {
      primary: new THREE.MeshBasicMaterial({ color: palette.primary }),
      warm: new THREE.MeshBasicMaterial({ color: palette.warm }),
      ink: new THREE.MeshBasicMaterial({ color: palette.ink }),
      muted: new THREE.MeshBasicMaterial({ color: palette.muted }),
      prismWire: new THREE.MeshBasicMaterial({
        color: palette.primary,
        wireframe: true,
        transparent: true,
        opacity: isDark ? 0.34 : 0.28,
      }),
      outerLine: new THREE.LineBasicMaterial({
        color: palette.muted,
        transparent: true,
        opacity: isDark ? 0.3 : 0.24,
      }),
    };
  }, [isDark]);

  useEffect(() => {
    return () => {
      coreGeometry.dispose();
      relayGeometry.dispose();
      centerPrismGeometry.dispose();
      outerOctaSource.dispose();
      outerEdgesGeometry.dispose();
    };
  }, [coreGeometry, relayGeometry, centerPrismGeometry, outerOctaSource, outerEdgesGeometry]);

  useEffect(() => {
    return () => {
      materials.primary.dispose();
      materials.warm.dispose();
      materials.ink.dispose();
      materials.muted.dispose();
      materials.prismWire.dispose();
      materials.outerLine.dispose();
    };
  }, [materials]);

  const initialVectors = useMemo(() => BUILD_NODES.map((n) => new THREE.Vector3(...n.start)), []);
  const targetVectors = useMemo(() => BUILD_NODES.map((n) => new THREE.Vector3(...n.target)), []);

  useFrame((state, delta) => {
    if (!reducedMotion) {
      progressRef.current = Math.min(1, progressRef.current + delta * 0.9);
    }
    const eased = reducedMotion ? 1 : 1 - Math.pow(1 - progressRef.current, 3);
    const elapsed = state.clock.elapsedTime;

    nodeRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.position.lerpVectors(initialVectors[idx], targetVectors[idx], eased);
      if (!reducedMotion && eased > 0.92) {
        mesh.position.y += Math.sin(elapsed * 1.15 + idx * 0.8) * 0.018;
      }
    });

    if (coreCageRef.current && !reducedMotion) {
      coreCageRef.current.rotation.y += delta * 0.24;
      coreCageRef.current.rotation.x += delta * 0.14;
      const pulse = 0.96 + Math.sin(elapsed * 1.2) * 0.04;
      coreCageRef.current.scale.setScalar(pulse * eased);
    }

    if (outerShellRef.current && !reducedMotion) {
      outerShellRef.current.rotation.y -= delta * 0.11;
      outerShellRef.current.rotation.z += delta * 0.06;
    }

    if (groupRef.current && !reducedMotion) {
      const targetRotY = state.pointer.x * 0.16;
      const targetRotX = -state.pointer.y * 0.1;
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

  const primaryEdgeColor = isDark ? '#0F76C0' : '#0A6F8C';
  const relayEdgeColor = isDark ? '#2A303D' : '#64748B';

  return (
    <group ref={groupRef} position={[1.55, 0.08, 0]}>
      <mesh
        ref={coreCageRef}
        position={[0, 0.2, 0]}
        geometry={centerPrismGeometry}
        material={materials.prismWire}
      />
      <lineSegments
        ref={outerShellRef}
        position={[0, 0.12, -0.18]}
        geometry={outerEdgesGeometry}
        material={materials.outerLine}
      />
      {BUILD_NODES.map((node, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            nodeRefs.current[idx] = el;
          }}
          position={reducedMotion ? node.target : node.start}
          geometry={idx < 3 ? coreGeometry : relayGeometry}
          material={materials[node.role]}
        />
      ))}
      {EDGES.map(([a, b], idx) => (
        <Line
          key={idx}
          points={[BUILD_NODES[a].target, BUILD_NODES[b].target]}
          color={idx < 3 ? primaryEdgeColor : relayEdgeColor}
          lineWidth={idx < 3 ? 1.8 : 1}
          transparent
          opacity={idx < 3 ? 0.65 : 0.34}
        />
      ))}
    </group>
  );
};

const HeroBuildCanvas: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const reducedMotion = prefersReducedMotion();

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5.4], fov: 46 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      >
        <BuildField isDark={isDark} reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
};

export default HeroBuildCanvas;
