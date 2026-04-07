import { useIsMobile } from "@/hooks/use-mobile";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from "lucide-react";
import { useCallback, useEffect, useRef } from "react";

interface TouchZone {
  id: string;
  label: string;
  onStart: () => void;
  onEnd: () => void;
  className: string;
  icon?: React.ReactNode;
  activeColor?: string;
}

interface MobileControlsProps {
  onThrottleStart: () => void;
  onThrottleEnd: () => void;
  onBrakeStart: () => void;
  onBrakeEnd: () => void;
  onSteerLeft: () => void;
  onSteerRight: () => void;
  onSteerEnd: () => void;
  onHandbrakeStart: () => void;
  onHandbrakeEnd: () => void;
  throttle: number;
  brake: number;
  steering: number;
  handbrake: boolean;
}

interface SteeringArcProps {
  steering: number;
  onSteerLeft: () => void;
  onSteerRight: () => void;
  onSteerEnd: () => void;
}

function SteeringArc({
  steering,
  onSteerLeft,
  onSteerRight,
  onSteerEnd,
}: SteeringArcProps) {
  const leftActive = steering < -0.1;
  const rightActive = steering > 0.1;

  return (
    <div className="flex items-center gap-1" data-ocid="mobile-steer">
      {/* Left steer */}
      <button
        type="button"
        aria-label="Steer left"
        className={`w-16 h-16 rounded-full border-2 flex items-center justify-center transition-smooth active:scale-95 select-none touch-none ${
          leftActive
            ? "border-accent bg-accent/30 shadow-hud-glow"
            : "border-accent/40 bg-background/60 backdrop-blur-sm"
        }`}
        onTouchStart={(e) => {
          e.preventDefault();
          onSteerLeft();
        }}
        onTouchEnd={(e) => {
          e.preventDefault();
          onSteerEnd();
        }}
        onMouseDown={onSteerLeft}
        onMouseUp={onSteerEnd}
        onMouseLeave={onSteerEnd}
        data-ocid="mobile-steer-left"
      >
        <ChevronLeft
          className={`w-7 h-7 ${leftActive ? "text-accent" : "text-foreground/70"}`}
        />
      </button>

      {/* Center indicator arc */}
      <div className="relative w-12 h-12 flex items-center justify-center">
        <svg
          viewBox="0 0 48 48"
          className="w-12 h-12"
          aria-label="Steering indicator"
        >
          <title>Steering position</title>
          {/* Background arc */}
          <path
            d="M 6 40 A 22 22 0 0 1 42 40"
            fill="none"
            stroke="oklch(var(--border))"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Active arc */}
          {steering !== 0 && (
            <path
              d={
                steering < 0
                  ? "M 24 18 A 22 22 0 0 0 6 40"
                  : "M 24 18 A 22 22 0 0 1 42 40"
              }
              fill="none"
              stroke="oklch(var(--accent))"
              strokeWidth="3"
              strokeLinecap="round"
              style={{ opacity: Math.abs(steering) }}
            />
          )}
          {/* Center dot */}
          <circle cx="24" cy="18" r="3" fill="oklch(var(--accent))" />
        </svg>
      </div>

      {/* Right steer */}
      <button
        type="button"
        aria-label="Steer right"
        className={`w-16 h-16 rounded-full border-2 flex items-center justify-center transition-smooth active:scale-95 select-none touch-none ${
          rightActive
            ? "border-accent bg-accent/30 shadow-hud-glow"
            : "border-accent/40 bg-background/60 backdrop-blur-sm"
        }`}
        onTouchStart={(e) => {
          e.preventDefault();
          onSteerRight();
        }}
        onTouchEnd={(e) => {
          e.preventDefault();
          onSteerEnd();
        }}
        onMouseDown={onSteerRight}
        onMouseUp={onSteerEnd}
        onMouseLeave={onSteerEnd}
        data-ocid="mobile-steer-right"
      >
        <ChevronRight
          className={`w-7 h-7 ${rightActive ? "text-accent" : "text-foreground/70"}`}
        />
      </button>
    </div>
  );
}

export function MobileControls({
  onThrottleStart,
  onThrottleEnd,
  onBrakeStart,
  onBrakeEnd,
  onSteerLeft,
  onSteerRight,
  onSteerEnd,
  onHandbrakeStart,
  onHandbrakeEnd,
  throttle,
  brake,
  steering,
  handbrake,
}: MobileControlsProps) {
  const isMobile = useIsMobile();
  const isTouchDevice = useRef(false);

  useEffect(() => {
    isTouchDevice.current =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;
  }, []);

  if (!isMobile && !isTouchDevice.current) return null;

  const pedals: TouchZone[] = [
    {
      id: "throttle",
      label: "GAS",
      onStart: onThrottleStart,
      onEnd: onThrottleEnd,
      className: `w-20 h-20 rounded-full border-2 flex flex-col items-center justify-center gap-1 transition-smooth active:scale-95 select-none touch-none ${
        throttle > 0
          ? "border-accent bg-accent/30 shadow-hud-glow"
          : "border-accent/40 bg-background/60 backdrop-blur-sm"
      }`,
      icon: (
        <ChevronUp
          className={`w-6 h-6 ${throttle > 0 ? "text-accent" : "text-foreground/70"}`}
        />
      ),
      activeColor: throttle > 0 ? "text-accent" : "text-foreground/60",
    },
    {
      id: "brake",
      label: "BRAKE",
      onStart: onBrakeStart,
      onEnd: onBrakeEnd,
      className: `w-20 h-20 rounded-full border-2 flex flex-col items-center justify-center gap-1 transition-smooth active:scale-95 select-none touch-none ${
        brake > 0
          ? "border-destructive bg-destructive/20 shadow-[0_0_16px_rgba(255,60,0,0.4)]"
          : "border-destructive/30 bg-background/60 backdrop-blur-sm"
      }`,
      icon: (
        <ChevronDown
          className={`w-6 h-6 ${brake > 0 ? "text-destructive" : "text-foreground/70"}`}
        />
      ),
      activeColor: brake > 0 ? "text-destructive" : "text-foreground/60",
    },
  ];

  return (
    <div
      className="absolute inset-0 pointer-events-none z-30"
      data-ocid="mobile-controls"
      aria-label="Mobile game controls"
    >
      {/* Steering — bottom center */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-auto">
        <SteeringArc
          steering={steering}
          onSteerLeft={onSteerLeft}
          onSteerRight={onSteerRight}
          onSteerEnd={onSteerEnd}
        />
      </div>

      {/* Throttle + Brake — bottom right */}
      <div className="absolute bottom-6 right-6 flex flex-col gap-3 items-center pointer-events-auto">
        {pedals.map((zone) => (
          <button
            key={zone.id}
            type="button"
            aria-label={zone.label}
            className={zone.className}
            onTouchStart={(e) => {
              e.preventDefault();
              zone.onStart();
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              zone.onEnd();
            }}
            onMouseDown={zone.onStart}
            onMouseUp={zone.onEnd}
            onMouseLeave={zone.onEnd}
            data-ocid={`mobile-${zone.id}`}
          >
            {zone.icon}
            <span
              className={`font-mono text-[9px] font-bold tracking-widest leading-none ${zone.activeColor}`}
            >
              {zone.label}
            </span>
          </button>
        ))}
      </div>

      {/* Handbrake — bottom left */}
      <div className="absolute bottom-6 left-6 pointer-events-auto">
        <button
          type="button"
          aria-label="Handbrake / Drift"
          className={`w-16 h-16 rounded-sm border-2 flex flex-col items-center justify-center gap-1 transition-smooth active:scale-95 select-none touch-none ${
            handbrake
              ? "border-secondary bg-secondary/30 shadow-[0_0_16px_rgba(255,120,0,0.5)]"
              : "border-secondary/40 bg-background/60 backdrop-blur-sm"
          }`}
          onTouchStart={(e) => {
            e.preventDefault();
            onHandbrakeStart();
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            onHandbrakeEnd();
          }}
          onMouseDown={onHandbrakeStart}
          onMouseUp={onHandbrakeEnd}
          onMouseLeave={onHandbrakeEnd}
          data-ocid="mobile-handbrake"
        >
          <span className="text-lg">💨</span>
          <span
            className={`font-mono text-[9px] font-bold tracking-widest leading-none ${handbrake ? "text-secondary" : "text-foreground/60"}`}
          >
            DRIFT
          </span>
        </button>
      </div>
    </div>
  );
}
