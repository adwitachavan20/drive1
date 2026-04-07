import { useGameStore } from "@/store/gameStore";
import type { GameControls } from "@/types/game";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

// Physics constants
const MAX_SPEED_KMH = 220;
const ACCELERATION = 28;
const BRAKE_FORCE = 45;
const ENGINE_BRAKE = 4;
const STEERING_SPEED = 2.4;
const MAX_STEER_ANGLE = 0.55;
const DRIFT_THRESHOLD = 0.32;
const TRACTION_FACTOR = 0.88;
const HANDBRAKE_REAR_SLIP = 0.55;

function kphToMs(kph: number) {
  return kph / 3.6;
}
function msToKph(ms: number) {
  return ms * 3.6;
}

function calcRPM(speed: number, gear: number): number {
  const gearRatios = [3.5, 2.2, 1.6, 1.2, 0.95, 0.78];
  const ratio = gearRatios[Math.min(gear - 1, gearRatios.length - 1)];
  const wheelCircum = 2.0; // meters
  const finalDrive = 3.73;
  const rpm = (speed / wheelCircum) * ratio * finalDrive * 60;
  return Math.max(800, Math.min(7200, rpm));
}

function calcGear(speed: number): number {
  if (speed < 20) return 1;
  if (speed < 50) return 2;
  if (speed < 90) return 3;
  if (speed < 130) return 4;
  if (speed < 170) return 5;
  return 6;
}

export function useCarPhysics(getControls: () => GameControls) {
  const { updateCarState, tickTimer, gamePhase } = useGameStore((s) => ({
    updateCarState: s.updateCarState,
    tickTimer: s.tickTimer,
    gamePhase: s.gamePhase,
  }));

  const velocityRef = useRef(new THREE.Vector3(0, 0, 0));
  const positionRef = useRef(new THREE.Vector3(0, 0.5, 0));
  const yawRef = useRef(0); // radians
  const steerRef = useRef(0);
  const wheelSlipRef = useRef<[number, number, number, number]>([0, 0, 0, 0]);

  const carGroupRef = useRef<THREE.Group | null>(null);

  useFrame((_, delta) => {
    if (gamePhase !== "playing") return;

    const dt = Math.min(delta, 0.05); // cap to 50ms
    const controls = getControls();
    const vel = velocityRef.current;
    const pos = positionRef.current;

    const currentSpeedMs = vel.length();
    const currentSpeedKph = msToKph(currentSpeedMs);

    // --- Steering ---
    const targetSteer = controls.steering * MAX_STEER_ANGLE;
    const steerDelta = targetSteer - steerRef.current;
    steerRef.current +=
      Math.sign(steerDelta) *
      Math.min(Math.abs(steerDelta), STEERING_SPEED * dt);

    // --- Yaw from steering (speed-dependent) ---
    const speedFactor = Math.min(currentSpeedKph / 40, 1);
    const turnRate = (steerRef.current / MAX_STEER_ANGLE) * speedFactor * 1.8;
    yawRef.current += turnRate * dt * Math.sign(currentSpeedMs + 0.01);

    // --- Longitudinal force ---
    let longAccel = 0;
    if (controls.throttle > 0 && currentSpeedKph < MAX_SPEED_KMH) {
      // Torque curve simulation: peak torque at mid-RPM
      const rpm = calcRPM(currentSpeedMs, calcGear(currentSpeedKph));
      const torqueCurve = Math.min(
        1,
        Math.max(0.4, 1 - Math.abs(rpm - 4500) / 5000),
      );
      longAccel = controls.throttle * ACCELERATION * torqueCurve;
    } else if (controls.brake > 0) {
      longAccel = -controls.brake * BRAKE_FORCE * Math.sign(currentSpeedMs);
    } else {
      longAccel = -ENGINE_BRAKE * Math.sign(currentSpeedMs);
    }

    // --- Lateral traction / drift ---
    const yaw = yawRef.current;
    const forwardDir = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    const rightDir = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));

    // Slip angle = difference between velocity direction and car heading
    const lateralVel = vel.dot(rightDir);
    void vel.dot(forwardDir); // forwardVel used implicitly via direction reference

    const handbrake = controls.handbrake;
    const rearSlip = handbrake ? HANDBRAKE_REAR_SLIP : TRACTION_FACTOR;
    const lateralFriction = (-lateralVel * rearSlip) / dt;
    const lateralForce =
      Math.min(Math.abs(lateralFriction), 9.81 * rearSlip * 10) *
      Math.sign(lateralFriction);

    // Apply lateral corrective force
    vel.addScaledVector(rightDir, lateralForce * dt);

    // Apply longitudinal acceleration
    vel.addScaledVector(forwardDir, longAccel * dt);

    // Clamp max speed
    const maxMs = kphToMs(MAX_SPEED_KMH);
    if (vel.length() > maxMs) vel.setLength(maxMs);

    // Speed near zero snap
    if (vel.length() < 0.05 && controls.throttle === 0) vel.set(0, 0, 0);

    // Update position
    pos.addScaledVector(vel, dt);

    // Ground clamp
    pos.y = 0.5;

    // Wheel slip (visual only)
    const slip = Math.abs(lateralVel) / Math.max(1, currentSpeedMs);
    wheelSlipRef.current = [0, 0, slip, slip];

    // Update car group transform
    if (carGroupRef.current) {
      carGroupRef.current.position.copy(pos);
      carGroupRef.current.rotation.y = yaw;
      // Body roll from steering
      carGroupRef.current.rotation.z = -steerRef.current * 0.12 * speedFactor;
    }

    // Tick timer
    tickTimer(dt);

    // Update store
    updateCarState({
      position: [pos.x, pos.y, pos.z],
      velocity: [vel.x, vel.y, vel.z],
      rotation: [0, 0, 0, 1],
      speed: msToKph(vel.length()),
      rpm: calcRPM(currentSpeedMs, calcGear(currentSpeedKph)),
      gear: calcGear(currentSpeedKph),
      isDrifting:
        Math.abs(steerRef.current) > DRIFT_THRESHOLD && currentSpeedKph > 30,
      driftAngle: Math.abs(steerRef.current),
      steeringAngle: steerRef.current,
      throttle: controls.throttle,
      brake: controls.brake,
      handbrake,
      wheelSlip: wheelSlipRef.current,
    });
  });

  return { carGroupRef };
}
