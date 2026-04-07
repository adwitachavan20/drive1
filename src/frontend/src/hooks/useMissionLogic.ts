import { useGameStore } from "@/store/gameStore";
import type { MissionResult, MissionType } from "@/types/game";
// MissionType used in resolveMissionInternalType parameter
import { useFrame } from "@react-three/fiber";
import { useCallback, useRef } from "react";
import * as THREE from "three";

export interface WaypointDef {
  position: THREE.Vector3;
  radius: number;
}

// Mission-type configs
const FUEL_PENALTY_PER_THROTTLE = 0.018; // % per frame at full throttle
const FUEL_IDLE_DRAIN = 0.003; // % per frame
const DRIFT_THRESHOLD_MS = 4.5; // m/s lateral velocity to start drift scoring
const DRIFT_SCORE_RATE = 12; // pts per second while drifting
const PARKING_POS_TOLERANCE = 2.8; // meters
const PARKING_ROT_TOLERANCE = 0.38; // radians

type MissionInternalType =
  | "speed_run"
  | "parking"
  | "traffic_evasion"
  | "fuel_challenge"
  | "race"
  | "drift"
  | "delivery"
  | "pursuit"
  | "time_attack";

// Map game store mission type + id to internal type
function resolveMissionInternalType(
  type: MissionType,
  id: string,
): MissionInternalType {
  if (id === "mission_speed_run") return "speed_run";
  if (id === "mission_parking") return "parking";
  if (id === "mission_evasion") return "traffic_evasion";
  if (id === "mission_fuel") return "fuel_challenge";
  return type as MissionInternalType;
}

interface UseMissionLogicOptions {
  /** World-space car position (updates every frame) */
  getCarPosition: () => THREE.Vector3;
  /** Car yaw in radians */
  getCarYaw: () => number;
  /** Current lateral velocity m/s */
  getLateralVelocity: () => number;
  /** Current throttle 0–1 */
  getThrottle: () => number;
  /** Parking waypoint world position */
  parkingWaypoint?: THREE.Vector3;
  /** Parking waypoint yaw (target heading) */
  parkingYaw?: number;
}

export function useMissionLogic({
  getCarPosition,
  getCarYaw,
  getLateralVelocity,
  getThrottle,
  parkingWaypoint,
  parkingYaw = 0,
}: UseMissionLogicOptions) {
  const {
    currentMission,
    gamePhase,
    timer,
    score,
    collisions,
    updateScore,
    updateFuel,
    completeMission,
  } = useGameStore((s) => ({
    currentMission: s.currentMission,
    gamePhase: s.gamePhase,
    timer: s.timer,
    score: s.score,
    collisions: s.collisions,
    updateScore: s.updateScore,
    updateFuel: s.updateFuel,
    completeMission: s.completeMission,
  }));

  const completedRef = useRef(false);
  const driftTimerRef = useRef(0);
  const topSpeedRef = useRef(0);
  const maxDriftAngleRef = useRef(0);

  const buildResult = useCallback(
    (completed: boolean): MissionResult => {
      const t = timer;
      const stars: 0 | 1 | 2 | 3 = completed
        ? score >= (currentMission?.targetScore ?? 0) * 0.9
          ? 3
          : score >= (currentMission?.targetScore ?? 0) * 0.6
            ? 2
            : 1
        : 0;
      return {
        missionId: currentMission?.id ?? "",
        score: Math.round(score),
        timeElapsed: t,
        collisions,
        topSpeed: topSpeedRef.current,
        maxDriftAngle: maxDriftAngleRef.current,
        completed,
        stars,
      };
    },
    [currentMission, score, timer, collisions],
  );

  const failMission = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    completeMission(buildResult(false));
  }, [completeMission, buildResult]);

  const succeedMission = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    completeMission(buildResult(true));
  }, [completeMission, buildResult]);

  useFrame((_, delta) => {
    if (gamePhase !== "playing" || !currentMission || completedRef.current)
      return;

    const dt = Math.min(delta, 0.05);
    const throttle = getThrottle();
    const lateralVel = getLateralVelocity();
    const pos = getCarPosition();
    const yaw = getCarYaw();

    // Update top speed tracking
    const { playerCar } = useGameStore.getState();
    if (playerCar.speed > topSpeedRef.current)
      topSpeedRef.current = playerCar.speed;
    if (playerCar.driftAngle > maxDriftAngleRef.current)
      maxDriftAngleRef.current = playerCar.driftAngle;

    const internalType = resolveMissionInternalType(
      currentMission.type,
      currentMission.id,
    );

    // --- Fuel drain (all missions) ---
    const fuelDrain =
      (throttle * FUEL_PENALTY_PER_THROTTLE + FUEL_IDLE_DRAIN) * 60 * dt;
    updateFuel(-fuelDrain);

    // Fuel empty → fail
    const currentFuel = useGameStore.getState().fuel;
    if (currentFuel <= 0) {
      failMission();
      return;
    }

    // --- Drift scoring (always active) ---
    if (Math.abs(lateralVel) > DRIFT_THRESHOLD_MS) {
      driftTimerRef.current += dt;
      if (driftTimerRef.current > 0.3) {
        updateScore(DRIFT_SCORE_RATE * dt);
      }
    } else {
      driftTimerRef.current = 0;
    }

    // --- Fuel challenge penalty ---
    if (internalType === "fuel_challenge") {
      // Extra penalty for heavy throttle
      if (throttle > 0.7) {
        updateScore(-8 * dt);
      }
    }

    // --- Speed Run: reach waypoint in time ---
    if (internalType === "speed_run" || internalType === "race") {
      const timeLimit = currentMission.timeLimit;
      const elapsed = useGameStore.getState().timer;
      if (elapsed >= timeLimit) {
        failMission();
        return;
      }
      // Check waypoint proximity (fixed at origin + 60z)
      const target = new THREE.Vector3(0, 0, 80);
      if (pos.distanceTo(target) < 6) {
        const timeBonus = Math.max(0, (timeLimit - elapsed) * 15);
        updateScore(timeBonus + 2000);
        succeedMission();
      }
    }

    // --- Parking: stop within tolerance of spot ---
    if (internalType === "parking") {
      const spot = parkingWaypoint ?? new THREE.Vector3(20, 0, 30);
      const posDist = new THREE.Vector3(pos.x, 0, pos.z).distanceTo(
        new THREE.Vector3(spot.x, 0, spot.z),
      );
      const yawDiff = Math.abs(
        ((yaw - parkingYaw + Math.PI) % (2 * Math.PI)) - Math.PI,
      );
      const speed = playerCar.speed;
      if (
        posDist < PARKING_POS_TOLERANCE &&
        yawDiff < PARKING_ROT_TOLERANCE &&
        speed < 2
      ) {
        const precisionBonus = Math.round(
          (1 - posDist / PARKING_POS_TOLERANCE) * 1500,
        );
        updateScore(precisionBonus + 1000);
        succeedMission();
      }
      // Time up
      if (useGameStore.getState().timer >= currentMission.timeLimit) {
        failMission();
      }
    }

    // --- Traffic Evasion: survive 60s without collision ---
    if (internalType === "traffic_evasion" || internalType === "pursuit") {
      const currentCollisions = useGameStore.getState().collisions;
      if (currentCollisions >= 3) {
        failMission();
        return;
      }
      const elapsed = useGameStore.getState().timer;
      if (elapsed >= 60) {
        updateScore(5000);
        succeedMission();
      }
    }

    // --- Drift mission ---
    if (internalType === "drift") {
      const elapsed = useGameStore.getState().timer;
      if (elapsed >= currentMission.timeLimit) {
        const finalScore = useGameStore.getState().score;
        if (finalScore >= currentMission.targetScore * 0.5) {
          succeedMission();
        } else {
          failMission();
        }
      }
    }

    // --- Time Attack ---
    if (internalType === "time_attack") {
      const target = new THREE.Vector3(0, 0, 100);
      if (pos.distanceTo(target) < 6) {
        const elapsed = useGameStore.getState().timer;
        const timeBonus = Math.max(
          0,
          (currentMission.timeLimit - elapsed) * 25,
        );
        updateScore(timeBonus + 3000);
        succeedMission();
      }
      if (useGameStore.getState().timer >= currentMission.timeLimit) {
        failMission();
      }
    }

    // --- Fuel challenge: reach target ---
    if (internalType === "fuel_challenge") {
      const target = new THREE.Vector3(-40, 0, -60);
      if (pos.distanceTo(target) < 8) {
        const fuelBonus = Math.round(currentFuel * 30);
        updateScore(fuelBonus + 1500);
        succeedMission();
      }
      if (useGameStore.getState().timer >= currentMission.timeLimit) {
        failMission();
      }
    }

    // --- Delivery ---
    if (internalType === "delivery") {
      const target = new THREE.Vector3(-30, 0, 70);
      if (pos.distanceTo(target) < 8) {
        const collisionPenalty = useGameStore.getState().collisions * 500;
        updateScore(Math.max(0, 3000 - collisionPenalty));
        succeedMission();
      }
      if (useGameStore.getState().timer >= currentMission.timeLimit) {
        failMission();
      }
    }

    void 0; // suppress unused warning
  });

  return { completedRef };
}
