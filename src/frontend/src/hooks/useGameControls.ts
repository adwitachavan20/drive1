import type { GameControls } from "@/types/game";
import { useCallback, useEffect, useRef, useState } from "react";

const DEFAULT_CONTROLS: GameControls = {
  throttle: 0,
  brake: 0,
  steering: 0,
  handbrake: false,
  touchJoystick: null,
};

export function useGameControls() {
  const controlsRef = useRef<GameControls>({ ...DEFAULT_CONTROLS });
  const keysRef = useRef<Set<string>>(new Set());
  const [touchJoystick, setTouchJoystick] = useState<{
    x: number;
    y: number;
  } | null>(null);

  const getControls = useCallback(() => controlsRef.current, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.code);
      if (
        [
          "Space",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "KeyW",
          "KeyA",
          "KeyS",
          "KeyD",
        ].includes(e.code)
      ) {
        e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  // Poll keys each frame via requestAnimationFrame
  useEffect(() => {
    let rafId: number;
    const tick = () => {
      const keys = keysRef.current;
      const throttle = keys.has("ArrowUp") || keys.has("KeyW") ? 1 : 0;
      const brake = keys.has("ArrowDown") || keys.has("KeyS") ? 1 : 0;
      const steerLeft = keys.has("ArrowLeft") || keys.has("KeyA") ? 1 : 0;
      const steerRight = keys.has("ArrowRight") || keys.has("KeyD") ? 1 : 0;
      const handbrake = keys.has("Space") || touchHandbrakeRef.current;

      // Include touch joystick
      const tj = controlsRef.current.touchJoystick;
      const touchThrottle = tj ? Math.max(0, -tj.y) : 0;
      const touchBrake = tj ? Math.max(0, tj.y) : 0;
      const touchSteering = tj ? tj.x : 0;

      controlsRef.current = {
        throttle: Math.max(throttle, touchThrottle),
        brake: Math.max(brake, touchBrake),
        steering: steerRight - steerLeft + touchSteering,
        handbrake,
        touchJoystick: tj,
      };
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const touchHandbrakeRef = useRef(false);

  const setTouchInput = useCallback(
    (joystick: { x: number; y: number; handbrake?: boolean } | null) => {
      if (joystick?.handbrake !== undefined) {
        touchHandbrakeRef.current = joystick.handbrake;
        // Don't update joystick position when only handbrake flag is sent
        return;
      }
      const pos = joystick ? { x: joystick.x, y: joystick.y } : null;
      setTouchJoystick(pos);
      controlsRef.current = { ...controlsRef.current, touchJoystick: pos };
    },
    [],
  );

  return { getControls, touchJoystick, setTouchInput };
}
