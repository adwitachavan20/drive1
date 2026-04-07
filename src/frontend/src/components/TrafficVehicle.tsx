import { useGameStore } from "@/store/gameStore";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

const TRAFFIC_SPEED = 9; // m/s cruising
const STOP_DISTANCE = 5; // meters from player to slow down
const SLOW_DISTANCE = 12;
const WAYPOINT_REACH = 3.5;

export interface TrafficWaypoint {
  x: number;
  z: number;
}

export interface TrafficVehicleProps {
  id: string;
  waypoints: TrafficWaypoint[];
  color?: string;
  startIndex?: number;
}

function TrafficCarModel({ color }: { color: string }) {
  return (
    <group>
      {/* Body */}
      <mesh position={[0, 0.35, 0]} castShadow>
        <boxGeometry args={[1.8, 0.5, 4.0]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.35} />
      </mesh>
      {/* Cabin */}
      <mesh position={[0, 0.73, 0.1]} castShadow>
        <boxGeometry args={[1.55, 0.42, 2.1]} />
        <meshStandardMaterial color="#0a0d14" metalness={0.4} roughness={0.5} />
      </mesh>
      {/* Windshield */}
      <mesh position={[0, 0.73, 1.1]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[1.48, 0.36, 0.07]} />
        <meshStandardMaterial
          color="#334466"
          opacity={0.4}
          transparent
          metalness={0.8}
          roughness={0.1}
        />
      </mesh>
      {/* Front lights */}
      <mesh position={[0.62, 0.3, 2.02]}>
        <boxGeometry args={[0.32, 0.08, 0.05]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={1.5}
        />
      </mesh>
      <mesh position={[-0.62, 0.3, 2.02]}>
        <boxGeometry args={[0.32, 0.08, 0.05]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={1.5}
        />
      </mesh>
      {/* Rear lights */}
      <mesh position={[0.58, 0.3, -2.02]}>
        <boxGeometry args={[0.3, 0.08, 0.05]} />
        <meshStandardMaterial
          color="#ff2200"
          emissive="#ff2200"
          emissiveIntensity={1.8}
        />
      </mesh>
      <mesh position={[-0.58, 0.3, -2.02]}>
        <boxGeometry args={[0.3, 0.08, 0.05]} />
        <meshStandardMaterial
          color="#ff2200"
          emissive="#ff2200"
          emissiveIntensity={1.8}
        />
      </mesh>
      {/* Wheels */}
      {[
        { pos: [0.92, -0.12, 1.35] as [number, number, number], key: "tfl" },
        { pos: [-0.92, -0.12, 1.35] as [number, number, number], key: "tfr" },
        { pos: [0.92, -0.12, -1.35] as [number, number, number], key: "trl" },
        { pos: [-0.92, -0.12, -1.35] as [number, number, number], key: "trr" },
      ].map((w) => (
        <group key={w.key} position={w.pos} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.34, 0.34, 0.22, 16]} />
            <meshStandardMaterial color="#111" roughness={0.9} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.18, 0.18, 0.24, 10]} />
            <meshStandardMaterial
              color="#666"
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function TrafficVehicle({
  id: _id,
  waypoints,
  color = "#1e3a5f",
  startIndex = 0,
}: TrafficVehicleProps) {
  const groupRef = useRef<THREE.Group>(null);
  const posRef = useRef(
    new THREE.Vector3(waypoints[startIndex].x, 0.5, waypoints[startIndex].z),
  );
  const yawRef = useRef(0);
  const waypointIdxRef = useRef((startIndex + 1) % waypoints.length);
  const stoppedRef = useRef(false);
  const collisionCooldownRef = useRef(false);

  const addCollision = useGameStore((s) => s.addCollision);
  const gamePhase = useGameStore((s) => s.gamePhase);

  useFrame((_, delta) => {
    if (gamePhase !== "playing") return;
    const dt = Math.min(delta, 0.05);
    const group = groupRef.current;
    if (!group) return;

    const playerPos = useGameStore.getState().playerCar.position;
    const playerVec = new THREE.Vector3(...playerPos);
    const distToPlayer = posRef.current.distanceTo(playerVec);

    // Stop if player is too close (avoid collision cascade)
    if (distToPlayer < STOP_DISTANCE) {
      stoppedRef.current = true;
    } else if (distToPlayer > SLOW_DISTANCE) {
      stoppedRef.current = false;
    }

    // Detect collision with player — cooldown prevents flooding addCollision at 60fps
    if (distToPlayer < 2.8 && !collisionCooldownRef.current) {
      collisionCooldownRef.current = true;
      addCollision();
      setTimeout(() => {
        collisionCooldownRef.current = false;
      }, 2000);
    }

    if (!stoppedRef.current) {
      const target = waypoints[waypointIdxRef.current];
      const targetVec = new THREE.Vector3(target.x, 0, target.z);
      const toTarget = new THREE.Vector3(
        target.x - posRef.current.x,
        0,
        target.z - posRef.current.z,
      );
      const dist = toTarget.length();

      if (dist < WAYPOINT_REACH) {
        waypointIdxRef.current =
          (waypointIdxRef.current + 1) % waypoints.length;
      } else {
        const slowFactor = distToPlayer < SLOW_DISTANCE ? 0.4 : 1.0;
        toTarget.normalize();
        const speed = TRAFFIC_SPEED * slowFactor * dt;

        posRef.current.addScaledVector(toTarget, speed);
        posRef.current.y = 0.5;

        // Smooth yaw toward target
        const targetYaw = Math.atan2(toTarget.x, toTarget.z);
        let yawDiff = targetYaw - yawRef.current;
        while (yawDiff > Math.PI) yawDiff -= 2 * Math.PI;
        while (yawDiff < -Math.PI) yawDiff += 2 * Math.PI;
        yawRef.current += yawDiff * Math.min(1, 4 * dt);
      }

      void targetVec; // used for future proximity zone
    }

    group.position.copy(posRef.current);
    group.rotation.y = yawRef.current;
  });

  return (
    <group
      ref={groupRef}
      position={[waypoints[startIndex].x, 0.5, waypoints[startIndex].z]}
    >
      <TrafficCarModel color={color} />
    </group>
  );
}

// Preset traffic routes for the city
export const TRAFFIC_CONFIGS: TrafficVehicleProps[] = [
  {
    id: "traffic-a",
    color: "#1e3a5f",
    startIndex: 0,
    waypoints: [
      { x: 4, z: -80 },
      { x: 4, z: -40 },
      { x: 4, z: 0 },
      { x: 4, z: 40 },
      { x: 4, z: 80 },
      { x: 4, z: 40 },
      { x: 4, z: 0 },
      { x: 4, z: -40 },
    ],
  },
  {
    id: "traffic-b",
    color: "#3a1e1e",
    startIndex: 3,
    waypoints: [
      { x: -4, z: 80 },
      { x: -4, z: 40 },
      { x: -4, z: 0 },
      { x: -4, z: -40 },
      { x: -4, z: -80 },
      { x: -4, z: -40 },
      { x: -4, z: 0 },
      { x: -4, z: 40 },
    ],
  },
  {
    id: "traffic-c",
    color: "#1a3a1e",
    startIndex: 1,
    waypoints: [
      { x: -80, z: 4 },
      { x: -40, z: 4 },
      { x: 0, z: 4 },
      { x: 40, z: 4 },
      { x: 80, z: 4 },
      { x: 40, z: 4 },
      { x: 0, z: 4 },
      { x: -40, z: 4 },
    ],
  },
];
