'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface SystemCore3DProps {
  status?: 'idle' | 'processing' | 'complete' | 'error';
  pulseIntensity?: number;
}

function CoreEntity({ status = 'idle', pulseIntensity = 1 }: SystemCore3DProps) {
  const coreRef = useRef<THREE.Mesh>(null);
  
  // Dynamic colors based on system status
  const colorMap = {
    idle: '#38bdf8',       // Sky blue
    processing: '#f59e0b', // Amber
    complete: '#10b981',   // Emerald
    error: '#ef4444',      // Red
  };

  const targetColor = colorMap[status];

  useFrame((state) => {
    if (!coreRef.current) return;
    const time = state.clock.getElapsedTime();
    
    // Breathing rotation and scaling based on status
    coreRef.current.rotation.x = time * (status === 'processing' ? 0.5 : 0.1);
    coreRef.current.rotation.y = time * (status === 'processing' ? 0.6 : 0.2);
    
    const scalePulse = status === 'processing' 
      ? 1 + Math.sin(time * 3) * 0.1 * pulseIntensity
      : 1 + Math.sin(time) * 0.05;
      
    coreRef.current.scale.set(scalePulse, scalePulse, scalePulse);
  });

  return (
    <Float speed={status === 'processing' ? 4 : 2} rotationIntensity={0.5} floatIntensity={1}>
      <Sphere ref={coreRef} args={[1, 64, 64]} scale={1.2}>
        <MeshDistortMaterial
          color={targetColor}
          emissive={targetColor}
          emissiveIntensity={status === 'processing' ? 1.5 : 0.5}
          distort={status === 'processing' ? 0.6 : 0.3}
          speed={status === 'processing' ? 4 : 2}
          roughness={0.2}
          metalness={0.8}
          wireframe={status === 'processing'}
        />
      </Sphere>
      {/* Core Aura */}
      <pointLight 
        color={targetColor} 
        intensity={status === 'processing' ? 3 : 1} 
        distance={5} 
      />
    </Float>
  );
}

function DataRings({ status = 'idle' }: SystemCore3DProps) {
    const ringGroup = useRef<THREE.Group>(null);
    
    useFrame((state) => {
        if (!ringGroup.current) return;
        const time = state.clock.getElapsedTime();
        ringGroup.current.rotation.x = Math.sin(time * 0.2) * 0.5;
        ringGroup.current.rotation.y = time * (status === 'processing' ? 0.8 : 0.1);
        ringGroup.current.rotation.z = Math.cos(time * 0.1) * 0.3;
    });

    const isProcessing = status === 'processing';

    return (
        <group ref={ringGroup}>
            <mesh rotation-x={Math.PI / 2}>
                <torusGeometry args={[2.2, 0.01, 16, 100]} />
                <meshBasicMaterial color="#38bdf8" transparent opacity={isProcessing ? 0.8 : 0.3} />
            </mesh>
            <mesh rotation-x={Math.PI / 3} rotation-y={Math.PI / 4}>
                <torusGeometry args={[2.5, 0.02, 16, 100]} />
                <meshBasicMaterial color="#8b5cf6" transparent opacity={isProcessing ? 0.6 : 0.2} />
            </mesh>
            {isProcessing && (
                 <mesh rotation-x={-Math.PI / 3} rotation-y={-Math.PI / 4}>
                     <torusGeometry args={[2.8, 0.03, 16, 100]} />
                     <meshBasicMaterial color="#f59e0b" transparent opacity={0.5} wireframe />
                 </mesh>
            )}
        </group>
    );
}

export default function SystemCore3D({ status = 'idle', pulseIntensity = 1 }: SystemCore3DProps) {
  return (
    <div className="w-full h-full min-h-[300px] relative">
      <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
        <OrbitControls enableZoom={false} autoRotate={status === 'processing'} autoRotateSpeed={2} enablePan={false} />
        <ambientLight intensity={0.2} />
        <CoreEntity status={status} pulseIntensity={pulseIntensity} />
        <DataRings status={status} />
      </Canvas>
      {/* Soft overlay gradient to blend nicely into UI */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,#020617_100%)] pointer-events-none z-10" />
    </div>
  );
}
