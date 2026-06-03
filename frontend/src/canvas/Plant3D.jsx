import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

export default function Plant3D({ plant, isSelected, onClick }) {
  const meshRef = useRef();

  // Smooth float animation
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.position.y = Math.sin(t * 1.5) * 0.05 + 0.1; // gentle floating
      meshRef.current.rotation.y = t * 0.05; // very slow rotation
    }
  });

  // Math to scale plant size dynamically from seed to mature plant
  // Stage scaling factor
  const growthScale = 0.1 + (plant.growthPercent / 100) * 0.9;

  // Color mappings based on health and hydration
  const healthRatio = (plant.health ?? 100) / 100;
  const waterRatio = (plant.waterLevel ?? 50) / 100;

  // Mix standard botanical green with brown/wilt color if health is low, or blue-green if highly hydrated
  const baseColor = [
    (1.0 - healthRatio) * 0.5 + 0.15,               // R: high if dying (brownish)
    healthRatio * 0.65 + waterRatio * 0.1,         // G: healthy green
    (1.0 - healthRatio) * 0.35 + waterRatio * 0.2  // B: hydrated bluish tone
  ];

  // -------------------------------------------------------------
  // PROCEDURAL MODELS BY CATEGORY
  // -------------------------------------------------------------

  const renderPlantGeometry = () => {
    const id = plant.catalogId;
    const stage = plant.growthStage;

    // 1. Seed stage (just a tiny brown pellet or small green cotyledon sprout)
    if (stage === 'Seed') {
      return (
        <group>
          {/* Seed pod */}
          <mesh castShadow position={[0, -0.05, 0]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial color="#5c4033" roughness={0.9} />
          </mesh>
          {/* Tiny emerging green sprout */}
          {plant.growthPercent > 5 && (
            <mesh castShadow position={[0, 0.04, 0]} rotation={[0.2, 0, 0.3]}>
              <cylinderGeometry args={[0.015, 0.015, 0.08]} />
              <meshStandardMaterial color="#66bb6a" />
            </mesh>
          )}
        </group>
      );
    }

    // 2. Sprout stage (two small leaves growing out of a stem)
    if (stage === 'Sprout') {
      return (
        <group>
          {/* Stem */}
          <mesh castShadow position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.02, 0.025, 0.2]} />
            <meshStandardMaterial color={baseColor} />
          </mesh>
          {/* Leaf 1 */}
          <mesh castShadow position={[0.06, 0.18, 0]} rotation={[0, 0, -0.5]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial color={baseColor} roughness={0.6} />
          </mesh>
          {/* Leaf 2 */}
          <mesh castShadow position={[-0.06, 0.18, 0]} rotation={[0, 0, 0.5]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial color={baseColor} roughness={0.6} />
          </mesh>
        </group>
      );
    }

    // 3. Mature Plant - Specialized models based on taxonomy/catalog ID
    
    // Model A: Succulent/Rosette (Aloe Vera, Echeveria, Jade, ZZ Plant)
    if (id === 'aloe_vera' || id === 'echeveria' || id === 'jade_plant' || id === 'zz_plant') {
      const leavesCount = id === 'echeveria' ? 16 : 8;
      return (
        <group>
          {/* Center core */}
          <mesh castShadow position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.04, 0.05, 0.1]} />
            <meshStandardMaterial color={baseColor} />
          </mesh>
          {/* Radiating thick leaves */}
          {Array.from({ length: leavesCount }).map((_, idx) => {
            const angle = (idx / leavesCount) * Math.PI * 2;
            const elevation = id === 'echeveria' ? 0.2 : 0.6; // upright aloe vs flat echeveria
            const leafLength = id === 'aloe_vera' ? 0.45 : 0.25;
            const radius = id === 'echeveria' ? 0.08 : 0.03;
            
            return (
              <mesh 
                key={idx}
                castShadow
                position={[Math.cos(angle) * 0.08, 0.08, Math.sin(angle) * 0.08]}
                rotation={[elevation, -angle, 0]}
              >
                <coneGeometry args={[radius, leafLength, 4]} />
                <meshStandardMaterial color={baseColor} roughness={0.8} />
              </mesh>
            );
          })}
        </group>
      );
    }

    // Model B: Upright stalks/leaves (Snake Plant, Boston Fern, Spider Plant, English Ivy)
    if (id === 'snake_plant' || id === 'spider_plant' || id === 'boston_fern' || id === 'english_ivy') {
      const stalks = id === 'snake_plant' ? 5 : 12;
      return (
        <group>
          {Array.from({ length: stalks }).map((_, idx) => {
            const angle = (idx / stalks) * Math.PI * 2;
            const stalkHeight = id === 'snake_plant' ? 0.6 : 0.4;
            const outwardTilt = id === 'snake_plant' ? 0.15 : 0.45; // spider plant arcs outward
            const width = id === 'snake_plant' ? 0.06 : 0.02;

            return (
              <mesh
                key={idx}
                castShadow
                position={[Math.cos(angle) * 0.06, stalkHeight / 2, Math.sin(angle) * 0.06]}
                rotation={[outwardTilt, -angle, 0]}
              >
                <boxGeometry args={[width, stalkHeight, 0.01]} />
                {/* For Snake plant, draw yellow stripes (slightly lighter borders) */}
                <meshStandardMaterial 
                  color={id === 'snake_plant' && idx % 2 === 0 ? '#4caf50' : baseColor} 
                  roughness={0.7} 
                />
              </mesh>
            );
          })}
        </group>
      );
    }

    // Model C: Flowering Plants (Peace Lily, African Violet, Begonia, Orchid, Lavender, Rosemary)
    const isFlowering = stage === 'Flower' || stage === 'Harvest';
    if (id === 'peace_lily' || id === 'orchid' || id === 'lavender' || id === 'african_violet' || id === 'begonia') {
      // Flower colors
      let flowerColor = '#ffffff'; // peace lily
      if (id === 'lavender') flowerColor = '#9c27b0';
      if (id === 'african_violet') flowerColor = '#673ab7';
      if (id === 'begonia') flowerColor = '#e91e63';
      if (id === 'orchid') flowerColor = '#f48fb1';

      return (
        <group>
          {/* Base bush leaves */}
          {Array.from({ length: 6 }).map((_, idx) => {
            const angle = (idx / 6) * Math.PI * 2;
            return (
              <mesh
                key={idx}
                castShadow
                position={[Math.cos(angle) * 0.1, 0.1, Math.sin(angle) * 0.1]}
                rotation={[0.3, -angle, 0.2]}
              >
                <sphereGeometry args={[0.15, 6, 6]} />
                <meshStandardMaterial color={baseColor} roughness={0.7} />
              </mesh>
            );
          })}

          {/* Central flower stalks */}
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.3]} />
            <meshStandardMaterial color={baseColor} />
          </mesh>

          {/* Flower bloom */}
          {isFlowering && (
            <group position={[0, 0.35, 0]}>
              {id === 'peace_lily' ? (
                // Elegant white leaf scoop
                <mesh castShadow rotation={[0.4, 0, 0.2]}>
                  <sphereGeometry args={[0.09, 8, 8]} />
                  <meshStandardMaterial color={flowerColor} roughness={0.4} emissive="#fffff0" emissiveIntensity={0.1} />
                </mesh>
              ) : id === 'lavender' ? (
                // Multiple purple spheres along stalk
                Array.from({ length: 4 }).map((_, fIdx) => (
                  <mesh key={fIdx} position={[0, fIdx * 0.05 - 0.05, 0]}>
                    <sphereGeometry args={[0.04, 6, 6]} />
                    <meshStandardMaterial color={flowerColor} roughness={0.8} />
                  </mesh>
                ))
              ) : (
                // Petaled flower (African violet/Begonia/Orchid)
                Array.from({ length: 5 }).map((_, fIdx) => {
                  const fAngle = (fIdx / 5) * Math.PI * 2;
                  return (
                    <mesh 
                      key={fIdx}
                      position={[Math.cos(fAngle) * 0.05, 0, Math.sin(fAngle) * 0.05]}
                      rotation={[0, -fAngle, 0]}
                    >
                      <boxGeometry args={[0.06, 0.02, 0.06]} />
                      <meshStandardMaterial color={flowerColor} />
                    </mesh>
                  );
                })
              )}
            </group>
          )}
        </group>
      );
    }

    // Model D: Fallback Broad Leaf Climber (Monstera, Fiddle Leaf Fig, Rubber Plant, Pothos, Chinese Evergreen)
    return (
      <group>
        {/* Central main trunk/vine */}
        <mesh castShadow position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.025, 0.035, 0.5]} />
          <meshStandardMaterial color={baseColor} />
        </mesh>
        
        {/* Alternating broad leaves on stems */}
        {Array.from({ length: 5 }).map((_, idx) => {
          const height = 0.12 + idx * 0.09;
          const rotationY = idx * 2.1; // offset leaves spiraling up
          const stemLength = 0.15;
          
          return (
            <group key={idx} position={[0, height, 0]} rotation={[0, rotationY, 0]}>
              {/* Petiole Stem */}
              <mesh position={[stemLength / 2, 0, 0]} rotation={[0, 0, 0.3]}>
                <cylinderGeometry args={[0.008, 0.012, stemLength]} />
                <meshStandardMaterial color={baseColor} />
              </mesh>
              {/* Flat circular broad leaf */}
              <mesh 
                castShadow 
                position={[stemLength, 0.03, 0]} 
                rotation={[0.3, 0, 0.6]}
              >
                <sphereGeometry args={[id === 'monstera' ? 0.18 : 0.14, 8, 8]} />
                <meshStandardMaterial color={baseColor} roughness={0.5} />
              </mesh>
            </group>
          );
        })}
      </group>
    );
  };

  return (
    <group 
      position={[plant.x, 0, plant.z]} 
      onClick={(e) => {
        e.stopPropagation();
        onClick(plant);
      }}
    >
      {/* Visual ring/light below plant to indicate selection */}
      {isSelected && (
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.22, 0.25, 32]} />
          <meshBasicMaterial color="var(--primary)" side={2} />
        </mesh>
      )}

      {/* Main Procedural Mesh Group */}
      <group ref={meshRef} scale={[growthScale, growthScale, growthScale]}>
        {renderPlantGeometry()}
      </group>
    </group>
  );
}
