import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

interface WaypointFlagProps {
  position: [number, number, number];
  type?: "goal" | "parking" | "fuel";
  label?: string;
}

export function MissionWaypoint({
  position,
  type = "goal",
  label,
}: WaypointFlagProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const poleRef = useRef<THREE.Group>(null);

  const color =
    type === "parking" ? "#ff9500" : type === "fuel" ? "#00ff88" : "#00e5ff";

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (ringRef.current) {
      // Pulsing scale
      const pulse = 1 + Math.sin(t * 3) * 0.08;
      ringRef.current.scale.set(pulse, pulse, pulse);
      // Rotate
      ringRef.current.rotation.y = t * 1.2;
    }

    if (poleRef.current) {
      // Gentle bob
      poleRef.current.position.y = position[1] + Math.sin(t * 2) * 0.15;
    }
  });

  return (
    <group ref={poleRef} position={position}>
      {/* Ground ring */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.05, 0]}
        ref={ringRef}
      >
        <ringGeometry args={[2.5, 3.2, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.8}
          transparent
          opacity={0.7}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Inner fill */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <circleGeometry args={[2.5, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.4}
          transparent
          opacity={0.18}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Vertical post */}
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 5, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>

      {/* Flag top */}
      <mesh position={[0.5, 5.1, 0]}>
        <boxGeometry args={[1.0, 0.5, 0.05]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.2}
        />
      </mesh>

      {/* Glow light */}
      <pointLight
        position={[0, 0.5, 0]}
        color={color}
        intensity={1.4}
        distance={10}
      />

      {/* Label sprite (CSS-based via plane) */}
      {label && (
        <mesh position={[0, 6.5, 0]}>
          <planeGeometry args={[3, 0.8]} />
          <meshStandardMaterial color="#000000" transparent opacity={0.7} />
        </mesh>
      )}
    </group>
  );
}

// Parking spot outline
interface ParkingSpotProps {
  position: [number, number, number];
  yaw?: number;
}

export function ParkingSpot({ position, yaw = 0 }: ParkingSpotProps) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (ref.current) {
      const t = clock.getElapsedTime();
      const alpha = 0.5 + Math.sin(t * 2) * 0.3;
      const children = Array.from(ref.current.children);
      for (const child of children) {
        if ((child as THREE.Mesh).material) {
          (
            (child as THREE.Mesh).material as THREE.MeshStandardMaterial
          ).opacity = alpha;
        }
      }
    }
  });

  return (
    <group ref={ref} position={position} rotation={[0, yaw, 0]}>
      {/* Parking box outline — 4 edges */}
      {[
        {
          id: "pe-top",
          pos: [0, 0.02, 2.4] as [number, number, number],
          w: 4.2,
          d: 0.12,
        },
        {
          id: "pe-bot",
          pos: [0, 0.02, -2.4] as [number, number, number],
          w: 4.2,
          d: 0.12,
        },
        {
          id: "pe-right",
          pos: [2.1, 0.02, 0] as [number, number, number],
          w: 0.12,
          d: 4.8,
        },
        {
          id: "pe-left",
          pos: [-2.1, 0.02, 0] as [number, number, number],
          w: 0.12,
          d: 4.8,
        },
      ].map((edge) => (
        <mesh key={edge.id} rotation={[-Math.PI / 2, 0, 0]} position={edge.pos}>
          <planeGeometry args={[edge.w, edge.d]} />
          <meshStandardMaterial
            color="#ff9500"
            emissive="#ff9500"
            emissiveIntensity={1.5}
            transparent
            opacity={0.8}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
      {/* P marker */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[0.6, 16]} />
        <meshStandardMaterial
          color="#ff9500"
          emissive="#ff9500"
          emissiveIntensity={0.5}
          transparent
          opacity={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
