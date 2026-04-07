import type { CameraMode } from "@/components/CameraController";
import { GameCanvas } from "@/components/GameCanvas";
import { HUD } from "@/components/HUD";
import { MobileControls } from "@/components/MobileControls";
import { Button } from "@/components/ui/button";
import { useGameControls } from "@/hooks/useGameControls";
import { useGameStore } from "@/store/gameStore";
import { useNavigate } from "@tanstack/react-router";
import { Home, Pause, Play, RotateCcw, Star } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

function ResultsOverlay({
  onMenu,
  onRetry,
}: { onMenu: () => void; onRetry: () => void }) {
  const { lastResult, currentMission } = useGameStore((s) => ({
    lastResult: s.lastResult,
    currentMission: s.currentMission,
  }));

  if (!lastResult) return null;
  const { stars, completed: won } = lastResult;

  return (
    <div
      className="absolute inset-0 flex items-center justify-center bg-background/90 backdrop-blur-md z-50"
      data-ocid="results-overlay"
    >
      <div className="bg-card border border-border rounded-sm p-8 max-w-md w-full mx-4 space-y-5 shadow-[0_0_60px_rgba(0,229,255,0.1)]">
        <div className="text-center pb-4 border-b border-border">
          <div
            className={`w-14 h-14 rounded-sm flex items-center justify-center mx-auto mb-3 ${
              won
                ? "bg-accent/10 border border-accent/30"
                : "bg-destructive/10 border border-destructive/30"
            }`}
          >
            <span className="text-2xl">{won ? "🏁" : "💥"}</span>
          </div>
          <h2
            className={`font-display font-bold text-2xl tracking-wide ${
              won ? "text-accent" : "text-destructive"
            }`}
          >
            {won ? "MISSION COMPLETE" : "MISSION FAILED"}
          </h2>
          <p className="text-muted-foreground font-mono text-xs mt-1 uppercase tracking-widest">
            {currentMission?.title}
          </p>
        </div>

        <div className="flex justify-center gap-2">
          {["sr0", "sr1", "sr2"].map((sk, i) => (
            <Star
              key={sk}
              className={`w-7 h-7 ${i < stars ? "text-yellow-400 fill-yellow-400" : "text-muted"}`}
            />
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "SCORE", value: lastResult.score.toLocaleString() },
            {
              label: "TIME",
              value: `${Math.floor(lastResult.timeElapsed / 60)}:${String(Math.floor(lastResult.timeElapsed % 60)).padStart(2, "0")}`,
            },
            {
              label: "TOP SPEED",
              value: `${Math.round(lastResult.topSpeed)} KM/H`,
            },
            { label: "COLLISIONS", value: String(lastResult.collisions) },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-background border border-border/50 rounded-sm p-3"
            >
              <p className="hud-label">{stat.label}</p>
              <p className="font-mono font-bold text-foreground text-base">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="flex gap-3 pt-2">
          <Button
            variant="outline"
            className="flex-1 font-mono tracking-widest border-border/60 text-muted-foreground hover:border-accent/40"
            onClick={onMenu}
            data-ocid="btn-results-menu"
          >
            <Home className="w-4 h-4 mr-2" /> MENU
          </Button>
          {won ? (
            <Button
              className="flex-1 font-mono tracking-widest bg-accent text-background hover:bg-accent/90"
              onClick={onMenu}
              data-ocid="btn-next"
            >
              NEXT MISSION
            </Button>
          ) : (
            <Button
              className="flex-1 font-mono tracking-widest bg-secondary/80 text-background hover:bg-secondary"
              onClick={onRetry}
              data-ocid="btn-retry"
            >
              <RotateCcw className="w-4 h-4 mr-2" /> RETRY
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function PauseOverlay({
  onResume,
  onMenu,
}: { onResume: () => void; onMenu: () => void }) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center bg-background/85 backdrop-blur-md z-50"
      data-ocid="pause-overlay"
    >
      <div className="bg-card border border-border rounded-sm p-8 max-w-sm w-full mx-4 space-y-5 shadow-[0_0_40px_rgba(0,229,255,0.08)]">
        <div className="text-center pb-4 border-b border-border">
          <div className="w-12 h-12 bg-accent/10 border border-accent/25 rounded-sm flex items-center justify-center mx-auto mb-3">
            <Pause className="w-6 h-6 text-accent" />
          </div>
          <h2 className="font-display font-bold text-foreground text-2xl tracking-wide">
            PAUSED
          </h2>
        </div>
        <Button
          className="w-full font-mono tracking-widest bg-accent text-background hover:bg-accent/90"
          onClick={onResume}
          data-ocid="btn-resume"
        >
          <Play className="w-4 h-4 mr-2" /> RESUME
        </Button>
        <Button
          variant="outline"
          className="w-full font-mono tracking-widest border-border/60 text-muted-foreground hover:border-accent/40 hover:text-foreground"
          onClick={onMenu}
          data-ocid="btn-menu"
        >
          <Home className="w-4 h-4 mr-2" /> MAIN MENU
        </Button>
      </div>
    </div>
  );
}

const CAMERA_CYCLE: CameraMode[] = ["follow", "driver", "topdown"];

export function GamePage() {
  const navigate = useNavigate();
  const { getControls, setTouchInput } = useGameControls();
  const [cameraMode, setCameraMode] = useState<CameraMode>("follow");
  const [showResults, setShowResults] = useState(false);
  const driftBonusRef = useRef(0);

  const {
    gamePhase,
    playerCar,
    score,
    fuel,
    collisions,
    timer,
    pauseGame,
    resumeGame,
    returnToMenu,
    currentMission,
    startMission,
  } = useGameStore((s) => ({
    gamePhase: s.gamePhase,
    playerCar: s.playerCar,
    score: s.score,
    fuel: s.fuel,
    collisions: s.collisions,
    timer: s.timer,
    pauseGame: s.pauseGame,
    resumeGame: s.resumeGame,
    returnToMenu: s.returnToMenu,
    currentMission: s.currentMission,
    startMission: s.startMission,
  }));

  if (playerCar.isDrifting) {
    driftBonusRef.current = Math.min(driftBonusRef.current + 0.5, 999);
  } else {
    driftBonusRef.current = 0;
  }

  const handleMenu = useCallback(() => {
    returnToMenu();
    navigate({ to: "/" });
  }, [returnToMenu, navigate]);

  const handleRetry = useCallback(() => {
    if (currentMission) {
      startMission(currentMission);
      setShowResults(false);
    } else {
      handleMenu();
    }
  }, [currentMission, startMission, handleMenu]);

  const cycleCamera = useCallback(() => {
    setCameraMode((prev) => {
      const idx = CAMERA_CYCLE.indexOf(prev);
      return CAMERA_CYCLE[(idx + 1) % CAMERA_CYCLE.length];
    });
  }, []);

  useEffect(() => {
    if ((gamePhase === "menu" || !currentMission) && gamePhase !== "results") {
      navigate({ to: "/" });
    }
  }, [gamePhase, currentMission, navigate]);

  useEffect(() => {
    if (gamePhase === "results") setShowResults(true);
  }, [gamePhase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape") {
        if (gamePhase === "playing") pauseGame();
        else if (gamePhase === "paused") resumeGame();
      }
      if (e.code === "KeyC") cycleCamera();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gamePhase, pauseGame, resumeGame, cycleCamera]);

  if (!currentMission && !showResults) return null;

  return (
    <div className="relative w-full h-full" data-ocid="game-page">
      <GameCanvas
        getControls={getControls}
        cameraMode={cameraMode}
        className="absolute inset-0 w-full h-full"
      />

      {/* HUD */}
      <div className="absolute inset-0 pointer-events-none">
        {currentMission && (
          <HUD
            speed={playerCar.speed}
            rpm={playerCar.rpm}
            gear={playerCar.gear}
            fuel={fuel}
            timer={timer}
            timeLimit={currentMission.timeLimit}
            score={score}
            collisions={collisions}
            isDrifting={playerCar.isDrifting}
            driftBonus={driftBonusRef.current}
            mission={currentMission}
            cameraMode={cameraMode}
            onCycleCamera={cycleCamera}
          />
        )}
      </div>

      {/* Mobile touch controls */}
      <div className="absolute inset-0 pointer-events-none lg:hidden">
        <MobileControls
          onThrottleStart={() => setTouchInput({ x: 0, y: -1 })}
          onThrottleEnd={() => setTouchInput(null)}
          onBrakeStart={() => setTouchInput({ x: 0, y: 1 })}
          onBrakeEnd={() => setTouchInput(null)}
          onSteerLeft={() => setTouchInput({ x: -1, y: 0 })}
          onSteerRight={() => setTouchInput({ x: 1, y: 0 })}
          onSteerEnd={() => setTouchInput(null)}
          onHandbrakeStart={() =>
            setTouchInput({ x: 0, y: 0, handbrake: true })
          }
          onHandbrakeEnd={() => setTouchInput({ x: 0, y: 0, handbrake: false })}
          throttle={0}
          brake={0}
          steering={0}
          handbrake={false}
        />
      </div>

      {/* Keyboard hints */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 pointer-events-none hidden lg:flex items-center gap-2">
        {[
          { key: "W / ↑", label: "GAS" },
          { key: "S / ↓", label: "BRAKE" },
          { key: "A/D / ←→", label: "STEER" },
          { key: "SPACE", label: "HANDBRAKE" },
          { key: "C", label: "CAMERA" },
          { key: "ESC", label: "PAUSE" },
        ].map((h) => (
          <div
            key={h.key}
            className="flex items-center gap-1 bg-background/55 backdrop-blur-sm border border-border/25 rounded-sm px-2 py-1"
          >
            <kbd className="font-mono text-[9px] text-accent bg-card px-1 py-0.5 rounded-sm">
              {h.key}
            </kbd>
            <span className="font-mono text-[9px] text-muted-foreground/70 uppercase tracking-wider">
              {h.label}
            </span>
          </div>
        ))}
      </div>

      {/* Exit */}
      <button
        type="button"
        className="absolute top-3 left-3 bg-background/60 backdrop-blur-sm border border-border/50 rounded-sm px-3 py-2 flex items-center gap-1.5 text-muted-foreground hover:text-destructive transition-smooth pointer-events-auto z-10"
        onClick={handleMenu}
        data-ocid="btn-exit"
        aria-label="Exit to menu"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span className="font-mono text-xs tracking-wider">EXIT</span>
      </button>

      {/* Pause */}
      <button
        type="button"
        className="absolute top-3 right-3 bg-background/60 backdrop-blur-sm border border-border/50 rounded-sm px-3 py-2 flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-smooth pointer-events-auto z-10"
        onClick={gamePhase === "playing" ? pauseGame : resumeGame}
        data-ocid="btn-pause"
        aria-label={gamePhase === "playing" ? "Pause" : "Resume"}
      >
        {gamePhase === "playing" ? (
          <Pause className="w-3.5 h-3.5" />
        ) : (
          <Play className="w-3.5 h-3.5" />
        )}
        <span className="font-mono text-xs tracking-wider">
          {gamePhase === "playing" ? "PAUSE" : "RESUME"}
        </span>
      </button>

      {gamePhase === "paused" && (
        <PauseOverlay onResume={resumeGame} onMenu={handleMenu} />
      )}

      {showResults && (
        <ResultsOverlay onMenu={handleMenu} onRetry={handleRetry} />
      )}
    </div>
  );
}
