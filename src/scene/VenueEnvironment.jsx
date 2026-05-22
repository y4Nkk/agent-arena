import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, Html } from "@react-three/drei";
import * as THREE from "three";

// Soft ambient particles (warm toned, very subtle)
function DustParticles({ count = 30 }) {
  const groupRef = useRef();
  const particles = useMemo(
    () =>
      Array.from({ length: count }).map(() => ({
        pos: [
          (Math.random() - 0.5) * 24,
          1 + Math.random() * 6,
          (Math.random() - 0.5) * 24,
        ],
        speed: 0.1 + Math.random() * 0.15,
        phase: Math.random() * Math.PI * 2,
        drift: 0.2 + Math.random() * 0.3,
      })),
    [count]
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.children.forEach((child, i) => {
      const p = particles[i];
      child.position.y =
        p.pos[1] + Math.sin(clock.elapsedTime * p.speed + p.phase) * p.drift;
      child.position.x =
        p.pos[0] + Math.sin(clock.elapsedTime * p.speed * 0.5 + p.phase) * 0.3;
    });
  });

  return (
    <group ref={groupRef}>
      {particles.map((p, i) => (
        <mesh key={i} position={p.pos}>
          <sphereGeometry args={[0.015, 6, 6]} />
          <meshStandardMaterial
            color="#d4a574"
            emissive="#d4a574"
            emissiveIntensity={0.3}
            transparent
            opacity={0.25}
          />
        </mesh>
      ))}
    </group>
  );
}

// Subtle decorative plant/tree element with variations
function DecorativeTree({ position, variant = 0 }) {
  const trunkH = 1.4 + variant * 0.3;
  const canopyR = 0.55 + variant * 0.2;
  const leafColor = variant % 2 === 0 ? "#6B8E6B" : "#7BA37B";
  const trunkColor = variant % 2 === 0 ? "#8B7355" : "#7A6650";

  return (
    <group position={position}>
      {/* Trunk */}
      <mesh position={[0, trunkH / 2, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.07, trunkH, 8]} />
        <meshStandardMaterial color={trunkColor} roughness={0.8} />
      </mesh>
      {/* Main canopy */}
      <mesh position={[0, trunkH + canopyR * 0.6, 0]} castShadow>
        <sphereGeometry args={[canopyR, 16, 16]} />
        <meshStandardMaterial
          color={leafColor}
          roughness={0.9}
          transparent
          opacity={0.85}
        />
      </mesh>
      {/* Secondary canopy blob */}
      <mesh
        position={[
          0.2 + variant * 0.1,
          trunkH + canopyR * 1.0,
          0.15 - variant * 0.1,
        ]}
        castShadow
      >
        <sphereGeometry args={[canopyR * 0.7, 12, 12]} />
        <meshStandardMaterial
          color={variant % 2 === 0 ? "#7BA37B" : "#8BC48B"}
          roughness={0.9}
          transparent
          opacity={0.8}
        />
      </mesh>
      {/* Small pot/base */}
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.18, 0.14, 0.2, 12]} />
        <meshStandardMaterial color="#B8A88A" roughness={0.7} metalness={0.1} />
      </mesh>
    </group>
  );
}

// Wall partition with architectural detail
function WallPartition({ position, rotation, width = 6, height = 3.5 }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Main wall */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[width, height, 0.12]} />
        <meshStandardMaterial
          color="#E8E0D8"
          roughness={0.85}
          metalness={0.05}
        />
      </mesh>
      {/* Accent strip at top */}
      <mesh position={[0, height / 2 - 0.08, 0.07]}>
        <boxGeometry args={[width, 0.06, 0.01]} />
        <meshStandardMaterial
          color="#C8A96E"
          emissive="#C8A96E"
          emissiveIntensity={0.15}
          metalness={0.4}
          roughness={0.3}
        />
      </mesh>
      {/* Bottom baseboard */}
      <mesh position={[0, -height / 2 + 0.06, 0.07]}>
        <boxGeometry args={[width, 0.12, 0.02]} />
        <meshStandardMaterial color="#C8A96E" roughness={0.5} metalness={0.2} />
      </mesh>
    </group>
  );
}

// Pendant ceiling light
function PendantLight({ position, intensity = 0.8 }) {
  return (
    <group position={position}>
      {/* Wire/rod */}
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 1.6, 6]} />
        <meshStandardMaterial color="#4A3F35" metalness={0.5} roughness={0.3} />
      </mesh>
      {/* Shade */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.25, 0.35, 0.3, 16, 1, true]} />
        <meshStandardMaterial
          color="#F5EDE0"
          roughness={0.8}
          metalness={0.05}
          side={THREE.DoubleSide}
          transparent
          opacity={0.9}
        />
      </mesh>
      {/* Light bulb glow */}
      <mesh position={[0, -0.05, 0]}>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshStandardMaterial
          color="#FFF5E6"
          emissive="#FFF0D4"
          emissiveIntensity={1.5}
        />
      </mesh>
      {/* Light source */}
      <pointLight
        position={[0, -0.1, 0]}
        color="#FFF0D4"
        intensity={intensity}
        distance={10}
        decay={2}
        castShadow={false}
      />
    </group>
  );
}

// Wall-mounted decorative shelf
function WallShelf({ position, rotation }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Shelf board */}
      <mesh>
        <boxGeometry args={[1.2, 0.04, 0.25]} />
        <meshStandardMaterial color="#C8A96E" roughness={0.55} metalness={0.15} />
      </mesh>
      {/* Small decorative books */}
      <mesh position={[-0.3, 0.15, 0]}>
        <boxGeometry args={[0.18, 0.3, 0.16]} />
        <meshStandardMaterial color="#7C6A5B" roughness={0.8} />
      </mesh>
      <mesh position={[-0.08, 0.13, 0]}>
        <boxGeometry args={[0.15, 0.26, 0.16]} />
        <meshStandardMaterial color="#9B8B7A" roughness={0.8} />
      </mesh>
      <mesh position={[0.12, 0.14, 0]}>
        <boxGeometry args={[0.16, 0.28, 0.16]} />
        <meshStandardMaterial color="#6B5B4B" roughness={0.8} />
      </mesh>
      {/* Small potted succulent */}
      <group position={[0.4, 0.02, 0]}>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.07, 0.06, 0.12, 8]} />
          <meshStandardMaterial color="#D4C4B0" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshStandardMaterial color="#7BA37B" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

// Wall-mounted accent light sconce
function WallSconce({ position, rotation }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Mount plate */}
      <mesh position={[0, 0, 0.02]}>
        <boxGeometry args={[0.12, 0.18, 0.04]} />
        <meshStandardMaterial color="#C8A96E" metalness={0.4} roughness={0.3} />
      </mesh>
      {/* Arm */}
      <mesh position={[0, -0.08, 0.1]}>
        <boxGeometry args={[0.04, 0.04, 0.16]} />
        <meshStandardMaterial color="#8B7355" metalness={0.3} roughness={0.4} />
      </mesh>
      {/* Shade */}
      <mesh position={[0, -0.08, 0.18]}>
        <cylinderGeometry args={[0.06, 0.08, 0.12, 8, 1, true]} />
        <meshStandardMaterial
          color="#F5EDE0"
          roughness={0.8}
          side={THREE.DoubleSide}
          transparent
          opacity={0.85}
        />
      </mesh>
      <pointLight
        position={[0, -0.08, 0.22]}
        color="#FFF0D4"
        intensity={0.15}
        distance={5}
        decay={2}
      />
    </group>
  );
}

// Subtle ceiling beams
function CeilingBeams() {
  const beamColor = "#D4C4B0";
  const beamPositions = [
    [0, 7, -6],
    [0, 7, 0],
    [0, 7, 6],
  ];

  return (
    <group>
      {beamPositions.map((pos, i) => (
        <mesh key={i} position={pos}>
          <boxGeometry args={[30, 0.2, 0.35]} />
          <meshStandardMaterial color={beamColor} roughness={0.75} />
        </mesh>
      ))}
      {/* Cross beams */}
      {[-10, 0, 10].map((x, i) => (
        <mesh key={`cross-${i}`} position={[x, 7.05, 0]}>
          <boxGeometry args={[0.25, 0.22, 28]} />
          <meshStandardMaterial color={beamColor} roughness={0.75} />
        </mesh>
      ))}
    </group>
  );
}

// Subtle circular carpet/rug on the platform
function CarpetRing() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
      <ringGeometry args={[3, 6, 64]} />
      <meshStandardMaterial
        color="#D8C8B8"
        roughness={0.95}
        metalness={0}
        transparent
        opacity={0.4}
      />
    </mesh>
  );
}

export default function VenueEnvironment() {
  return (
    <>
      {/* Warm ambient lighting */}
      <ambientLight intensity={0.45} color="#FFF5E6" />
      <hemisphereLight
        skyColor="#FFF8F0"
        groundColor="#E8DDD0"
        intensity={0.35}
      />

      {/* Main directional light (warm sunlight feel) */}
      <directionalLight
        position={[-8, 14, 8]}
        intensity={1.0}
        color="#FFF0D4"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={35}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-bias={-0.0005}
      />

      {/* Subtle fill lights */}
      <pointLight
        position={[10, 5, -6]}
        color="#FFE4C4"
        intensity={0.25}
        distance={20}
      />
      <pointLight
        position={[-10, 5, -6]}
        color="#F5DEB3"
        intensity={0.25}
        distance={20}
      />

      {/* Floor - warm light wood tone */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.01, 0]}
        receiveShadow
      >
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial
          color="#E8DDD0"
          roughness={0.75}
          metalness={0.05}
        />
      </mesh>

      {/* Subtle circular platform in center */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, 0]}
        receiveShadow
      >
        <circleGeometry args={[10, 64]} />
        <meshStandardMaterial
          color="#F0E8DC"
          roughness={0.65}
          metalness={0.08}
        />
      </mesh>

      {/* Decorative carpet ring */}
      <CarpetRing />

      {/* Decorative wall partitions for depth */}
      <WallPartition position={[0, 1.75, -14]} rotation={[0, 0, 0]} width={28} />
      <WallPartition
        position={[-14, 1.75, 0]}
        rotation={[0, Math.PI / 2, 0]}
        width={28}
      />
      <WallPartition
        position={[14, 1.75, 0]}
        rotation={[0, Math.PI / 2, 0]}
        width={28}
      />

      {/* Ceiling beams for architectural depth */}
      <CeilingBeams />

      {/* Pendant ceiling lights - providing warm overhead illumination */}
      <PendantLight position={[-6, 5.5, -3]} intensity={0.6} />
      <PendantLight position={[6, 5.5, -3]} intensity={0.6} />
      <PendantLight position={[0, 5.5, 5]} intensity={0.5} />
      <PendantLight position={[-8, 5.5, 6]} intensity={0.4} />
      <PendantLight position={[8, 5.5, 6]} intensity={0.4} />

      {/* Wall shelves for visual richness */}
      <WallShelf position={[-5, 2.2, -13.8]} rotation={[0, 0, 0]} />
      <WallShelf position={[5, 2.2, -13.8]} rotation={[0, 0, 0]} />
      <WallShelf position={[-13.8, 2.2, -5]} rotation={[0, Math.PI / 2, 0]} />
      <WallShelf position={[13.8, 2.2, -5]} rotation={[0, -Math.PI / 2, 0]} />

      {/* Wall sconces for ambient lighting */}
      <WallSconce position={[-10, 2.5, -13.8]} rotation={[0, 0, 0]} />
      <WallSconce position={[0, 2.5, -13.8]} rotation={[0, 0, 0]} />
      <WallSconce position={[10, 2.5, -13.8]} rotation={[0, 0, 0]} />
      <WallSconce position={[-13.8, 2.5, -10]} rotation={[0, Math.PI / 2, 0]} />
      <WallSconce position={[-13.8, 2.5, 5]} rotation={[0, Math.PI / 2, 0]} />
      <WallSconce position={[13.8, 2.5, -10]} rotation={[0, -Math.PI / 2, 0]} />
      <WallSconce position={[13.8, 2.5, 5]} rotation={[0, -Math.PI / 2, 0]} />

      {/* Decorative trees with variety */}
      <DecorativeTree position={[-12, 0, -12]} variant={0} />
      <DecorativeTree position={[12, 0, -12]} variant={1} />
      <DecorativeTree position={[-12, 0, 10]} variant={2} />
      <DecorativeTree position={[12, 0, 10]} variant={3} />
      <DecorativeTree position={[-6, 0, -12]} variant={1} />
      <DecorativeTree position={[6, 0, -12]} variant={2} />

      {/* Subtle dust particles in the air */}
      <DustParticles count={25} />

      {/* Contact shadows for grounding */}
      <ContactShadows
        position={[0, 0.02, 0]}
        opacity={0.2}
        scale={30}
        blur={2.5}
        far={6}
        color="#8B7355"
      />

      {/* Title */}
      <Html
        position={[-12, 5.5, 0]}
        center
        distanceFactor={15}
        zIndexRange={[5, 0]}
      >
        <div
          style={{
            background: "rgba(255, 255, 255, 0.85)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            padding: "14px 28px",
            borderRadius: "16px",
            border: "1px solid rgba(200, 169, 110, 0.2)",
            whiteSpace: "nowrap",
            pointerEvents: "none",
            boxShadow:
              "0 8px 32px rgba(139, 115, 85, 0.12), 0 1px 3px rgba(0,0,0,0.06)",
          }}
        >
          <div
            style={{
              fontSize: "22px",
              fontWeight: 700,
              color: "#3D2E1F",
              textAlign: "center",
              letterSpacing: "3px",
              fontFamily: "'Inter', -apple-system, sans-serif",
            }}
          >
            AI 求职面试馆
          </div>
          <div
            style={{
              fontSize: "12px",
              color: "#8B7355",
              textAlign: "center",
              letterSpacing: "1.5px",
              marginTop: "4px",
              fontFamily: "'Inter', -apple-system, sans-serif",
            }}
          >
            选择一家模拟公司开始面试
          </div>
        </div>
      </Html>
    </>
  );
}
