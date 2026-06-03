import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import Plant3D from './Plant3D';
import GardenGrid from './GardenGrid';
import ParticleEffects from './ParticleEffects';

export default function GardenCanvas({ 
  plants, 
  selectedPlant, 
  onSelectPlant, 
  selectedSeed, 
  onPlantSeed,
  activeEffect,
  onDeselect
}) {
  return (
    <div className="canvas-container">
      <Canvas 
        shadows 
        camera={{ position: [0, 4, 5.5], fov: 45 }}
        onClick={onDeselect}
      >
        {/* Soft Ambient Light */}
        <ambientLight intensity={0.5} />

        {/* Sunlight Directional Light */}
        <directionalLight 
          castShadow
          position={[5, 8, 5]} 
          intensity={1.2} 
          shadow-mapSize-width={1024} 
          shadow-mapSize-height={1024}
          shadow-bias={-0.0001}
        />

        {/* Subtle ground bounce light */}
        <pointLight position={[0, -2, 0]} intensity={0.2} color="var(--primary)" />

        {/* Stylyzed Greenhouse Planter Plate */}
        <mesh receiveShadow position={[0, -0.05, 0]}>
          <cylinderGeometry args={[3.2, 3.3, 0.1, 64]} />
          <meshStandardMaterial 
            color="#091410" 
            roughness={0.85} 
            metalness={0.2}
          />
        </mesh>
        
        {/* Outer styling glow ring */}
        <mesh position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.25, 3.28, 64]} />
          <meshBasicMaterial color="var(--primary)" transparent opacity={0.15} />
        </mesh>

        {/* 3D Slot Grid triggers */}
        <GardenGrid 
          plants={plants} 
          selectedSeed={selectedSeed} 
          onPlant={onPlantSeed} 
        />

        {/* Active Plants */}
        {plants.map((plant) => (
          <Plant3D 
            key={plant.id || plant._id} 
            plant={plant} 
            isSelected={selectedPlant && (selectedPlant.id === plant.id || selectedPlant._id === plant._id)}
            onClick={onSelectPlant}
          />
        ))}

        {/* Water/NPK Spray particles */}
        <ParticleEffects effect={activeEffect} />

        {/* Camera interaction */}
        <OrbitControls 
          enableDamping
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2 - 0.05} // don't go under ground plane
          minDistance={2.5}
          maxDistance={8}
        />
      </Canvas>
    </div>
  );
}
