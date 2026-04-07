import type { CameraMode } from "@/components/CameraController";
import { CameraController } from "@/components/CameraController";
import { CityEnvironment } from "@/components/CityEnvironment";
import { MissionWaypoint, ParkingSpot } from "@/components/MissionWaypoint";
import { PlayerCar } from "@/components/PlayerCar";
import { TRAFFIC_CONFIGS, TrafficVehicle } from "@/components/TrafficVehicle";
import { useMissionLogic } from "@/hooks/useMissionLogic";
import { useGameStore } from "@/store/gameStore";
import type { GameControls } from "@/types/game";
import { Grid, PerspectiveCamera } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useRef } from "react";
import * as THREE from "three";

// Mission logic bridge — reads car position from store each frame
function MissionBridge({
  getControls,
  carGroupRef,
}: {
  getControls: () => GameControls;
  carGroupRef: React.RefObject<THREE.Group | null>;
}) {
  const latVelRef = useRef(0);
  const yawRef = useRef(0);

  useFrame(() => {
    const state = useGameStore.getState().playerCar;
    const yaw = yawRef.current;
    const vel = new THREE.Vector3(state.velocity[0], 0, state.velocity[2]);
    const rightDir = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    latVelRef.current = vel.dot(rightDir);

    if (carGroupRef.current) {
      yawRef.current = carGroupRef.current.rotation.y;
    }
  });

  useMissionLogic({
    getCarPosition: () =>
      carGroupRef.current
        ? carGroupRef.current.position
        : new THREE.Vector3(0, 0, 0),
    getCarYaw: () => yawRef.current,
    getLateralVelocity: () => latVelRef.current,
    getThrottle: () => getControls().throttle,
  });

  return null;
}

// Waypoints for each mission type
function MissionOverlays() {
  const mission = useGameStore((s) => s.currentMission);
  if (!mission) return null;

  const { type, id } = mission;
  if (type === "race" || id === "mission_speed_run") {
    return <MissionWaypoint position={[0, 0, 80]} type="goal" label="FINISH" />;
  }
  if (id === "mission_parking" || type === "delivery") {
    return (
      <>
        <MissionWaypoint position={[20, 0, 30]} type="parking" label="PARK" />
        <ParkingSpot position={[20, 0.01, 30]} yaw={0} />
      </>
    );
  }
  if (id === "mission_fuel" || type === "time_attack") {
    return (
      <MissionWaypoint position={[-40, 0, -60]} type="fuel" label="DEST" />
    );
  }
  if (type === "drift") {
    return (
      <MissionWaypoint position={[0, 0, 40]} type="goal" label="DRIFT ZONE" />
    );
  }
  return <MissionWaypoint position={[0, 0, 80]} type="goal" label="TARGET" />;
}

// Separate inner component that has access to proxyRef for both camera and mission bridge
function InnerCarScene({
  getControls,
  cameraMode,
}: {
  getControls: () => GameControls;
  cameraMode: CameraMode;
}) {
  const proxyRef = useRef<THREE.Group | null>(null);

  useFrame(() => {
    const state = useGameStore.getState().playerCar;
    if (proxyRef.current) {
      proxyRef.current.position.set(...state.position);
      const [vx, , vz] = state.velocity;
      const speed = Math.sqrt(vx * vx + vz * vz);
      if (speed > 0.1) {
        proxyRef.current.rotation.y = Math.atan2(vx, vz);
      }
    }
  });

  return (
    <>
      <group ref={proxyRef} />
      <CameraController carGroupRef={proxyRef} mode={cameraMode} />
      <MissionBridge getControls={getControls} carGroupRef={proxyRef} />
      <PlayerCar getControls={getControls} />
    </>
  );
}

interface GameSceneProps {
  getControls: () => GameControls;
  cameraMode: CameraMode;
}

function GameScene({ getControls, cameraMode }: GameSceneProps) {
  return (
    <>
      <PerspectiveCamera
        makeDefault
        fov={68}
        near={0.1}
        far={1200}
        position={[0, 5, -13]}
      />

      <ambientLight intensity={0.06} color="#000d22" />
      <directionalLight
        position={[15, 40, 20]}
        intensity={0.5}
        color="#1a3366"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={300}
        shadow-camera-left={-100}
        shadow-camera-right={100}
        shadow-camera-top={100}
        shadow-camera-bottom={-100}
      />
      <pointLight
        position={[0, 25, 0]}
        intensity={0.3}
        color="#0033aa"
        distance={80}
      />

      <Grid
        position={[0, 0, 0]}
        args={[600, 600]}
        cellSize={4}
        cellThickness={0.4}
        cellColor="#001133"
        sectionSize={20}
        sectionColor="#002244"
        sectionThickness={0.8}
        fadeDistance={250}
        fadeStrength={1}
        infiniteGrid
      />

      <CityEnvironment />
      <InnerCarScene getControls={getControls} cameraMode={cameraMode} />

      {TRAFFIC_CONFIGS.map((tc) => (
        <TrafficVehicle key={tc.id} {...tc} />
      ))}

      <MissionOverlays />
    </>
  );
}

interface GameCanvasProps {
  getControls: () => GameControls;
  cameraMode: CameraMode;
  className?: string;
}

export function GameCanvas({
  getControls,
  cameraMode,
  className,
}: GameCanvasProps) {
  return (
    <Canvas
      className={className}
      shadows
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 0.82,
      }}
      style={{ background: "#03050a" }}
    >
      <fog attach="fog" args={["#03050a", 40, 320]} />
      <Suspense fallback={null}>
        <GameScene getControls={getControls} cameraMode={cameraMode} />
      </Suspense>
    </Canvas>
  );
}
