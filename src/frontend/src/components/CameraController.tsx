import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";

export type CameraMode = "follow" | "topdown" | "driver";

interface CameraControllerProps {
  carGroupRef: React.RefObject<THREE.Group | null>;
  mode: CameraMode;
}

const FOLLOW_OFFSET = new THREE.Vector3(0, 5.5, -13);
const DRIVER_OFFSET = new THREE.Vector3(0, 1.05, 0.5);
const TOPDOWN_OFFSET = new THREE.Vector3(0, 42, 0);

export function CameraController({ carGroupRef, mode }: CameraControllerProps) {
  const posRef = useRef(new THREE.Vector3(0, 5.5, -13));
  const lookRef = useRef(new THREE.Vector3(0, 0, 0));
  const modeRef = useRef<CameraMode>(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useFrame(({ camera }) => {
    const car = carGroupRef.current;
    if (!car) return;

    const m = modeRef.current;

    if (m === "follow") {
      const worldOffset = FOLLOW_OFFSET.clone().applyQuaternion(car.quaternion);
      const targetPos = car.position.clone().add(worldOffset);
      posRef.current.lerp(targetPos, 0.08);
      const targetLook = car.position.clone().add(new THREE.Vector3(0, 0.8, 0));
      lookRef.current.lerp(targetLook, 0.12);
      camera.position.copy(posRef.current);
      camera.lookAt(lookRef.current);
      (camera as THREE.PerspectiveCamera).fov = 68;
    } else if (m === "driver") {
      const worldOffset = DRIVER_OFFSET.clone().applyQuaternion(car.quaternion);
      const targetPos = car.position.clone().add(worldOffset);
      posRef.current.lerp(targetPos, 0.22);
      // Look forward from car
      const fwdDir = new THREE.Vector3(0, 0, 8).applyQuaternion(car.quaternion);
      const targetLook = car.position.clone().add(fwdDir);
      lookRef.current.lerp(targetLook, 0.2);
      camera.position.copy(posRef.current);
      camera.lookAt(lookRef.current);
      (camera as THREE.PerspectiveCamera).fov = 80;
    } else {
      // top-down
      const targetPos = car.position.clone().add(TOPDOWN_OFFSET);
      posRef.current.lerp(targetPos, 0.06);
      camera.position.copy(posRef.current);
      camera.lookAt(car.position);
      (camera as THREE.PerspectiveCamera).fov = 60;
    }

    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  });

  return null;
}
