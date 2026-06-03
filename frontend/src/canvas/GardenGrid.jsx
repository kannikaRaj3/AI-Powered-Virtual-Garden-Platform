import React, { useState } from 'react';

export default function GardenGrid({ plants, selectedSeed, onPlant }) {
  const [hoveredSlot, setHoveredSlot] = useState(null);

  // Define 3x3 Grid coordinates
  const slots = [
    { id: 's1', x: -1.8, z: -1.8 },
    { id: 's2', x: 0,    z: -1.8 },
    { id: 's3', x: 1.8,  z: -1.8 },
    { id: 's4', x: -1.8, z: 0 },
    { id: 's5', x: 0,    z: 0 },
    { id: 's6', x: 1.8,  z: 0 },
    { id: 's7', x: -1.8, z: 1.8 },
    { id: 's8', x: 0,    z: 1.8 },
    { id: 's9', x: 1.8,  z: 1.8 }
  ];

  // Helper to check if a slot is occupied by an active plant
  const isSlotOccupied = (x, z) => {
    // Check if any plant is within 0.5 units of this slot coordinate
    return plants.some(p => Math.abs(p.x - x) < 0.5 && Math.abs(p.z - z) < 0.5);
  };

  return (
    <group>
      {/* 3D Grid helper lines */}
      <gridHelper args={[6, 6, '#10b981', '#162b21']} position={[0, 0.005, 0]} />

      {/* Interactable Slot Rings */}
      {slots.map((slot) => {
        const occupied = isSlotOccupied(slot.x, slot.z);
        const isHovered = hoveredSlot === slot.id;
        
        // Hide slot triggers if not planting, or if slot is already occupied
        if (occupied) return null;

        // Visual properties based on planting context
        let ringColor = 'rgba(255, 255, 255, 0.1)';
        let scale = 0.2;

        if (selectedSeed) {
          ringColor = isHovered ? 'var(--primary)' : 'rgba(16, 185, 129, 0.3)';
          scale = isHovered ? 0.35 : 0.25;
        }

        return (
          <mesh
            key={slot.id}
            position={[slot.x, 0.015, slot.z]}
            rotation={[-Math.PI / 2, 0, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              if (selectedSeed) setHoveredSlot(slot.id);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setHoveredSlot(null);
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (selectedSeed && !occupied) {
                onPlant(slot.x, slot.z);
                setHoveredSlot(null);
              }
            }}
          >
            <ringGeometry args={[scale - 0.04, scale, 32]} />
            <meshBasicMaterial 
              color={ringColor} 
              transparent 
              opacity={selectedSeed ? 0.8 : 0.2}
              side={2}
            />
          </mesh>
        );
      })}
    </group>
  );
}
