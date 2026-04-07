import { DriftSmoke } from "@/components/DriftSmoke";
import { useCarPhysics } from "@/hooks/useCarPhysics";
import type { GameControls } from "@/types/game";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";

// Wheel refs for rotation animation
interface PlayerCarModelProps {
  carGroupRef: React.RefObject<Group | null>;
  steeringAngle: number;
}

const WHEEL_DEFS = [
  {
    pos: [0.98, -0.15, 1.5] as [number, number, number],
    id: "fl",
    steered: true,
  },
  {
    pos: [-0.98, -0.15, 1.5] as [number, number, number],
    id: "fr",
    steered: true,
  },
  {
    pos: [0.98, -0.15, -1.5] as [number, number, number],
    id: "rl",
    steered: false,
  },
  {
    pos: [-0.98, -0.15, -1.5] as [number, number, number],
    id: "rr",
    steered: false,
  },
];

function WheelMesh({
  steered,
  steerAngle,
}: { steered: boolean; steerAngle: number }) {
  const rotRef = useRef<Group>(null);
  const spinRef = useRef(0);

  useFrame((_, delta) => {
    spinRef.current += delta * 8;
    if (rotRef.current) {
      rotRef.current.rotation.y = steered ? steerAngle : 0;
    }
  });

  return (
    <group ref={rotRef}>
      <group rotation={[0, 0, Math.PI / 2]}>
        {/* Tire */}
        <mesh castShadow>
          <cylinderGeometry args={[0.38, 0.38, 0.26, 20]} />
          <meshStandardMaterial color="#111" roughness={0.9} metalness={0.1} />
        </mesh>
        {/* Rim */}
        <mesh>
          <cylinderGeometry args={[0.24, 0.24, 0.28, 14]} />
          <meshStandardMaterial
            color="#888"
            metalness={0.92}
            roughness={0.08}
          />
        </mesh>
        {/* Rim spokes */}
        {["s0", "s1", "s2", "s3", "s4"].map((sk, si) => (
          <mesh
            key={sk}
            rotation={[0, (si / 5) * Math.PI * 2, 0]}
            position={[0, 0, 0]}
          >
            <boxGeometry args={[0.04, 0.04, 0.42]} />
            <meshStandardMaterial
              color="#666"
              metalness={0.85}
              roughness={0.1}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function PlayerCarBody({ carGroupRef, steeringAngle }: PlayerCarModelProps) {
  return (
    <group ref={carGroupRef} position={[0, 0.5, 0]}>
      {/* Main body */}
      <mesh position={[0, 0.35, 0]} castShadow>
        <boxGeometry args={[2.0, 0.55, 4.4]} />
        <meshStandardMaterial
          color="#0d1020"
          metalness={0.92}
          roughness={0.12}
        />
      </mesh>
      {/* Side skirts */}
      <mesh position={[1.04, 0.06, 0]}>
        <boxGeometry args={[0.08, 0.22, 4.0]} />
        <meshStandardMaterial
          color="#0a0d18"
          metalness={0.95}
          roughness={0.08}
        />
      </mesh>
      <mesh position={[-1.04, 0.06, 0]}>
        <boxGeometry args={[0.08, 0.22, 4.0]} />
        <meshStandardMaterial
          color="#0a0d18"
          metalness={0.95}
          roughness={0.08}
        />
      </mesh>
      {/* Cabin */}
      <mesh position={[0, 0.82, 0.15]} castShadow>
        <boxGeometry args={[1.72, 0.48, 2.4]} />
        <meshStandardMaterial
          color="#080c16"
          metalness={0.75}
          roughness={0.2}
        />
      </mesh>
      {/* Windshield */}
      <mesh position={[0, 0.85, 1.38]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[1.65, 0.44, 0.08]} />
        <meshStandardMaterial
          color="#00e5ff"
          opacity={0.12}
          transparent
          metalness={1}
          roughness={0}
        />
      </mesh>
      {/* Rear glass */}
      <mesh position={[0, 0.82, -1.22]} rotation={[-0.3, 0, 0]}>
        <boxGeometry args={[1.6, 0.4, 0.08]} />
        <meshStandardMaterial
          color="#334"
          opacity={0.25}
          transparent
          metalness={0.9}
          roughness={0}
        />
      </mesh>
      {/* Front bumper */}
      <mesh position={[0, 0.12, 2.28]}>
        <boxGeometry args={[1.9, 0.24, 0.18]} />
        <meshStandardMaterial color="#0a0a14" metalness={0.6} roughness={0.5} />
      </mesh>
      {/* Rear bumper */}
      <mesh position={[0, 0.12, -2.28]}>
        <boxGeometry args={[1.9, 0.24, 0.18]} />
        <meshStandardMaterial color="#0a0a14" metalness={0.6} roughness={0.5} />
      </mesh>
      {/* Front headlights — cyan strip */}
      <mesh position={[0.72, 0.3, 2.24]}>
        <boxGeometry args={[0.42, 0.1, 0.06]} />
        <meshStandardMaterial
          color="#00e5ff"
          emissive="#00e5ff"
          emissiveIntensity={4}
        />
      </mesh>
      <mesh position={[-0.72, 0.3, 2.24]}>
        <boxGeometry args={[0.42, 0.1, 0.06]} />
        <meshStandardMaterial
          color="#00e5ff"
          emissive="#00e5ff"
          emissiveIntensity={4}
        />
      </mesh>
      {/* Headlight beams */}
      <spotLight
        position={[0.6, 0.4, 2.2]}
        target-position={[0.6, -1, 15]}
        color="#c0e8ff"
        intensity={6}
        angle={0.28}
        penumbra={0.4}
        distance={40}
        castShadow={false}
      />
      <spotLight
        position={[-0.6, 0.4, 2.2]}
        target-position={[-0.6, -1, 15]}
        color="#c0e8ff"
        intensity={6}
        angle={0.28}
        penumbra={0.4}
        distance={40}
        castShadow={false}
      />
      {/* Rear lights — orange/red */}
      <mesh position={[0.72, 0.3, -2.24]}>
        <boxGeometry args={[0.38, 0.1, 0.06]} />
        <meshStandardMaterial
          color="#ff3000"
          emissive="#ff3000"
          emissiveIntensity={2.5}
        />
      </mesh>
      <mesh position={[-0.72, 0.3, -2.24]}>
        <boxGeometry args={[0.38, 0.1, 0.06]} />
        <meshStandardMaterial
          color="#ff3000"
          emissive="#ff3000"
          emissiveIntensity={2.5}
        />
      </mesh>
      {/* Spoiler */}
      <mesh position={[0, 0.76, -2.12]}>
        <boxGeometry args={[1.85, 0.07, 0.42]} />
        <meshStandardMaterial
          color="#0a0c18"
          metalness={0.97}
          roughness={0.08}
        />
      </mesh>
      {/* Spoiler supports */}
      <mesh position={[0.75, 0.55, -2.12]}>
        <boxGeometry args={[0.06, 0.44, 0.12]} />
        <meshStandardMaterial
          color="#0a0c18"
          metalness={0.97}
          roughness={0.08}
        />
      </mesh>
      <mesh position={[-0.75, 0.55, -2.12]}>
        <boxGeometry args={[0.06, 0.44, 0.12]} />
        <meshStandardMaterial
          color="#0a0c18"
          metalness={0.97}
          roughness={0.08}
        />
      </mesh>
      {/* Under-body glow */}
      <pointLight
        position={[0, -0.28, 0]}
        color="#00e5ff"
        intensity={1.0}
        distance={4}
      />

      {/* Wheels */}
      {WHEEL_DEFS.map((w) => (
        <group key={w.id} position={w.pos}>
          <WheelMesh steered={w.steered} steerAngle={steeringAngle} />
        </group>
      ))}
    </group>
  );
}

interface PlayerCarProps {
  getControls: () => GameControls;
}

export function PlayerCar({ getControls }: PlayerCarProps) {
  const { carGroupRef } = useCarPhysics(getControls);
  const steerRef = useRef(0);

  useFrame(() => {
    const c = getControls();
    steerRef.current += (c.steering * 0.5 - steerRef.current) * 0.15;
  });

  return (
    <>
      <PlayerCarBody
        carGroupRef={carGroupRef}
        steeringAngle={steerRef.current}
      />
      <DriftSmoke carGroupRef={carGroupRef} />
    </>
  );
}
