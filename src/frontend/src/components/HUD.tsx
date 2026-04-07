import type { CameraMode } from "@/components/CameraController";
import type { MissionConfig } from "@/types/game";
import { Camera, Wind } from "lucide-react";

interface HUDProps {
  speed: number;
  rpm: number;
  gear: number;
  fuel: number;
  timer: number;
  timeLimit: number;
  score: number;
  collisions: number;
  isDrifting: boolean;
  driftBonus: number;
  mission: MissionConfig;
  cameraMode: CameraMode;
  onCycleCamera: () => void;
}

function SpeedArc({
  speed,
  maxSpeed = 220,
}: { speed: number; maxSpeed?: number }) {
  const pct = Math.min(speed / maxSpeed, 1);
  const r = 44;
  const circumference = 2 * Math.PI * r;
  const startAngle = -210; // degrees
  const sweepAngle = 240; // degrees arc
  void circumference; // used for reference, arc computed via path

  // SVG arc path for partial arc
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const cx = 50;
  const cy = 50;
  const start = toRad(startAngle - 90);
  const end = toRad(startAngle - 90 + sweepAngle);
  const sx = cx + r * Math.cos(start);
  const sy = cy + r * Math.sin(start);
  const ex = cx + r * Math.cos(end);
  const ey = cy + r * Math.sin(end);

  const filled = toRad(startAngle - 90 + sweepAngle * pct);
  const fx = cx + r * Math.cos(filled);
  const fy = cy + r * Math.sin(filled);

  return (
    <div className="relative w-32 h-32" data-ocid="hud-speedarc">
      <svg
        className="w-full h-full"
        viewBox="0 0 100 100"
        aria-label="Speed gauge"
      >
        <title>Speed Arc</title>
        {/* Background arc */}
        <path
          d={`M ${sx} ${sy} A ${r} ${r} 0 1 1 ${ex} ${ey}`}
          fill="none"
          stroke="oklch(var(--muted))"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* Filled arc */}
        <path
          d={`M ${sx} ${sy} A ${r} ${r} 0 ${sweepAngle * pct > 180 ? 1 : 0} 1 ${fx} ${fy}`}
          fill="none"
          stroke={
            speed > maxSpeed * 0.85
              ? "oklch(var(--destructive))"
              : "oklch(var(--accent))"
          }
          strokeWidth="5"
          strokeLinecap="round"
          className="transition-all duration-100"
        />
        {/* Tick marks */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const a = toRad(startAngle - 90 + sweepAngle * t);
          const ix = cx + (r - 6) * Math.cos(a);
          const iy = cy + (r - 6) * Math.sin(a);
          const ox = cx + (r + 1) * Math.cos(a);
          const oy = cy + (r + 1) * Math.sin(a);
          return (
            <line
              key={`tick-${t}`}
              x1={ox}
              y1={oy}
              x2={ix}
              y2={iy}
              stroke="oklch(var(--muted-foreground))"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      {/* Center readout */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono font-bold text-3xl text-foreground leading-none">
          {Math.round(speed)}
        </span>
        <span className="font-mono text-[9px] text-accent tracking-[0.2em] mt-0.5">
          KM/H
        </span>
      </div>
    </div>
  );
}

function RPMBar({ rpm, maxRpm = 7200 }: { rpm: number; maxRpm?: number }) {
  const pct = Math.min(rpm / maxRpm, 1);
  const redline = rpm > maxRpm * 0.82;
  return (
    <div className="w-full" data-ocid="hud-rpm">
      <div className="flex justify-between items-center mb-0.5">
        <span className="hud-label">RPM</span>
        <span
          className={`font-mono text-xs font-bold ${redline ? "text-destructive" : "text-foreground"}`}
        >
          {Math.round(rpm).toLocaleString()}
        </span>
      </div>
      <div className="gauge-bar h-2">
        <div
          className="gauge-fill h-full transition-all duration-75"
          style={{
            width: `${pct * 100}%`,
            background: redline
              ? "oklch(var(--destructive))"
              : "linear-gradient(90deg, oklch(var(--accent)), oklch(var(--primary)))",
          }}
        />
      </div>
    </div>
  );
}

function FuelGauge({ fuel }: { fuel: number }) {
  const critical = fuel < 15;
  const low = fuel < 30;
  return (
    <div className="w-full" data-ocid="hud-fuel">
      <div className="flex justify-between items-center mb-0.5">
        <span className="hud-label">FUEL</span>
        <span
          className={`font-mono text-xs font-bold ${critical ? "text-destructive animate-pulse" : low ? "text-secondary" : "text-foreground"}`}
        >
          {Math.round(fuel)}%
        </span>
      </div>
      <div className="gauge-bar h-2">
        <div
          className="gauge-fill h-full transition-all duration-200"
          style={{
            width: `${fuel}%`,
            background: critical
              ? "oklch(var(--destructive))"
              : low
                ? "oklch(var(--secondary))"
                : "oklch(var(--accent))",
          }}
        />
      </div>
    </div>
  );
}

function TimerDisplay({
  timer,
  timeLimit,
  missionType,
}: {
  timer: number;
  timeLimit: number;
  missionType: string;
}) {
  const isCountdown =
    missionType === "race" ||
    missionType === "time_attack" ||
    missionType === "pursuit";
  const display = isCountdown ? Math.max(0, timeLimit - timer) : timer;
  const mins = Math.floor(display / 60);
  const secs = Math.floor(display % 60);
  const ms = Math.floor((display % 1) * 100);
  const urgent = isCountdown && display < 10;

  return (
    <div
      className={`font-mono font-bold text-2xl tracking-widest leading-none ${urgent ? "text-destructive animate-pulse" : "text-foreground"}`}
      data-ocid="hud-timer"
    >
      {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
      <span className="text-sm text-muted-foreground">
        .{String(ms).padStart(2, "0")}
      </span>
    </div>
  );
}

const CAMERA_LABELS: Record<CameraMode, string> = {
  follow: "CHASE",
  topdown: "TOP",
  driver: "COCKPIT",
};

export function HUD({
  speed,
  rpm,
  gear,
  fuel,
  timer,
  timeLimit,
  score,
  collisions,
  isDrifting,
  driftBonus,
  mission,
  cameraMode,
  onCycleCamera,
}: HUDProps) {
  return (
    <>
      {/* Top bar */}
      <div
        className="absolute top-0 left-0 right-0 flex justify-between items-start p-3 pointer-events-none"
        data-ocid="hud-topbar"
      >
        {/* Left — timer + collisions */}
        <div className="bg-background/75 backdrop-blur-md border border-border/50 rounded-sm px-3 py-2 min-w-[110px]">
          <p className="hud-label mb-1">TIME</p>
          <TimerDisplay
            timer={timer}
            timeLimit={timeLimit}
            missionType={mission.type}
          />
          <p className="hud-label mt-1.5">
            HITS{" "}
            <span
              className={`font-bold ${collisions >= 3 ? "text-destructive" : collisions > 0 ? "text-secondary" : "text-foreground"}`}
            >
              {collisions}
            </span>
          </p>
        </div>

        {/* Center — mission name */}
        <div className="bg-background/75 backdrop-blur-md border border-accent/25 rounded-sm px-4 py-2 text-center shadow-[0_0_20px_rgba(0,229,255,0.08)]">
          <p className="hud-label">MISSION</p>
          <p className="font-mono font-bold text-accent text-sm tracking-wide uppercase max-w-[160px] truncate">
            {mission.title}
          </p>
          <p className="font-mono text-[9px] text-muted-foreground tracking-wider uppercase mt-0.5">
            {mission.type.replace("_", " ")}
          </p>
        </div>

        {/* Right — score */}
        <div className="bg-background/75 backdrop-blur-md border border-border/50 rounded-sm px-3 py-2 min-w-[110px] text-right">
          <p className="hud-label">SCORE</p>
          <p className="font-mono font-bold text-lg text-foreground tracking-widest">
            {score.toLocaleString()}
          </p>
          {driftBonus > 0 && (
            <p className="font-mono text-xs text-secondary font-bold">
              +{Math.round(driftBonus)} DRIFT
            </p>
          )}
        </div>
      </div>

      {/* Bottom-right — main gauges */}
      <div
        className="absolute bottom-4 right-4 pointer-events-none"
        data-ocid="hud-gauges"
      >
        <div className="bg-background/80 backdrop-blur-md border border-border/50 rounded-sm p-4 w-48 space-y-3 shadow-[0_0_24px_rgba(0,229,255,0.06)]">
          <div className="flex items-center justify-between">
            <SpeedArc speed={speed} />
          </div>
          {/* Gear badge */}
          <div className="flex items-center justify-between px-1">
            <div className="text-center">
              <p className="hud-label">GEAR</p>
              <p className="font-mono font-bold text-secondary text-2xl leading-none">
                {gear}
              </p>
            </div>
            <div className="text-center">
              <p className="hud-label">ENGINE</p>
              <p className="font-mono text-[10px] text-muted-foreground">
                {rpm > 6000 ? "REDLINE" : rpm > 4000 ? "PEAK" : "LOW"}
              </p>
            </div>
          </div>
          <RPMBar rpm={rpm} />
          <FuelGauge fuel={fuel} />
        </div>
      </div>

      {/* Bottom-left — drift + camera */}
      <div className="absolute bottom-4 left-4 pointer-events-none flex flex-col gap-2">
        {/* Drift indicator */}
        <div
          className={`bg-background/75 backdrop-blur-md border rounded-sm px-4 py-2 transition-all duration-200 ${
            isDrifting
              ? "border-secondary/60 shadow-[0_0_20px_rgba(255,120,0,0.35)]"
              : "border-border/40"
          }`}
          data-ocid="hud-drift"
        >
          <div className="flex items-center gap-2">
            <Wind
              className={`w-3.5 h-3.5 ${isDrifting ? "text-secondary" : "text-muted-foreground"}`}
            />
            <div>
              <p className="hud-label">HANDLING</p>
              <p
                className={`font-mono font-bold text-xs tracking-widest ${
                  isDrifting ? "text-secondary" : "text-muted-foreground"
                }`}
              >
                {isDrifting ? "◆ DRIFTING" : "GRIP"}
              </p>
            </div>
          </div>
        </div>

        {/* Camera mode */}
        <button
          type="button"
          className="bg-background/75 backdrop-blur-md border border-border/40 rounded-sm px-3 py-1.5 pointer-events-auto flex items-center gap-2 hover:border-accent/40 transition-smooth"
          onClick={onCycleCamera}
          data-ocid="btn-camera"
          aria-label="Cycle camera mode"
        >
          <Camera className="w-3 h-3 text-accent" />
          <span className="font-mono text-[10px] text-muted-foreground tracking-wider">
            {CAMERA_LABELS[cameraMode]}
          </span>
          <kbd className="font-mono text-[9px] text-muted-foreground/60 bg-card px-1 rounded-sm">
            C
          </kbd>
        </button>
      </div>
    </>
  );
}
