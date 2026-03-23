import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import type { Points as ThreePoints } from 'three';

const ParticleField = () => {
  const pointsRef = useRef<ThreePoints>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(2200 * 3);
    for (let i = 0; i < 2200 * 3; i += 3) {
      arr[i] = (Math.random() - 0.5) * 24;
      arr[i + 1] = (Math.random() - 0.5) * 14;
      arr[i + 2] = (Math.random() - 0.5) * 12;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.05;
    pointsRef.current.rotation.x += delta * 0.01;
  });

  return (
    <Points ref={pointsRef} positions={positions} stride={3} frustumCulled>
      <PointMaterial transparent color="#66a8ff" size={0.045} sizeAttenuation depthWrite={false} />
    </Points>
  );
};

export const MoleculeBackground = () => {
  return (
    <div className="pointer-events-none absolute inset-0">
      <Canvas camera={{ position: [0, 0, 6], fov: 70 }}>
        <ambientLight intensity={0.6} />
        <pointLight position={[5, 4, 2]} intensity={4} color="#5fa5ff" />
        <pointLight position={[-4, -2, 2]} intensity={3} color="#7f5dff" />
        <ParticleField />
      </Canvas>
    </div>
  );
};
