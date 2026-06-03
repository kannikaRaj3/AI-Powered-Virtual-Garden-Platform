import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function ParticleEffects({ effect }) {
  const pointsRef = useRef();

  // Create static positions and velocities for 80 particles
  const particleCount = 80;
  const [positions, velocities, colors] = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const vel = new Float32Array(particleCount * 3);
    const col = new Float32Array(particleCount * 3);
    return [pos, vel, col];
  }, []);

  // Initialize particle offsets when effect changes
  useMemo(() => {
    if (!effect || !effect.active) return;

    const isWater = effect.type === 'water';

    for (let i = 0; i < particleCount; i++) {
      // Offset around the target plant position
      const radius = 0.15 + Math.random() * 0.2;
      const theta = Math.random() * Math.PI * 2;
      
      // X and Z coordinates
      pos[i * 3] = effect.x + Math.cos(theta) * radius;
      pos[i * 3 + 2] = effect.z + Math.sin(theta) * radius;
      
      if (isWater) {
        // Water falls: start high
        pos[i * 3 + 1] = 0.8 + Math.random() * 0.4;
        
        // Velocity (downward)
        vel[i * 3] = (Math.random() - 0.5) * 0.05;
        vel[i * 3 + 1] = -0.5 - Math.random() * 0.5; // fall rate
        vel[i * 3 + 2] = (Math.random() - 0.5) * 0.05;
        
        // Blue colors
        col[i * 3] = 0.0;
        col[i * 3 + 1] = 0.6 + Math.random() * 0.4;
        col[i * 3 + 2] = 0.9;
      } else {
        // Fertilizer sparkles rise: start low
        pos[i * 3 + 1] = 0.05 + Math.random() * 0.1;
        
        // Velocity (upward, outward)
        vel[i * 3] = Math.cos(theta) * 0.15;
        vel[i * 3 + 1] = 0.4 + Math.random() * 0.4; // rise rate
        vel[i * 3 + 2] = Math.sin(theta) * 0.15;
        
        // Pink/Gold sparkles
        col[i * 3] = 0.9;
        col[i * 3 + 1] = 0.1 + Math.random() * 0.3;
        col[i * 3 + 2] = 0.6 + Math.random() * 0.4;
      }
    }
  }, [effect, positions, velocities, colors]);

  useFrame((state, delta) => {
    if (!effect || !effect.active || !pointsRef.current) return;

    const isWater = effect.type === 'water';
    const geo = pointsRef.current.geometry;
    const posArr = geo.attributes.position.array;

    for (let i = 0; i < particleCount; i++) {
      // Update Y position
      posArr[i * 3 + 1] += velocities[i * 3 + 1] * delta;
      
      // Update X & Z with slight drift
      posArr[i * 3] += velocities[i * 3] * delta;
      posArr[i * 3 + 2] += velocities[i * 3 + 2] * delta;

      // Reset loop boundaries
      if (isWater) {
        if (posArr[i * 3 + 1] < 0.02) {
          // splash reset
          posArr[i * 3 + 1] = 0.8 + Math.random() * 0.4;
        }
      } else {
        if (posArr[i * 3 + 1] > 0.8) {
          // fade out reset
          posArr[i * 3 + 1] = 0.05 + Math.random() * 0.1;
        }
      }
    }
    
    geo.attributes.position.needsUpdate = true;
  });

  if (!effect || !effect.active) return null;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.045}
        vertexColors
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
