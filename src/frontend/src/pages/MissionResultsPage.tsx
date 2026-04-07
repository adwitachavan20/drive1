import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useGameStore } from "@/store/gameStore";
import type { MissionResult } from "@/types/game";
import { useNavigate } from "@tanstack/react-router";
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  RotateCcw,
  Star,
  Trophy,
  XCircle,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useMemo } from "react";

interface ScoreBreakdownItem {
  id: string;
  label: string;
  value: number;
  positive: boolean;
  detail: string;
}

function computeBreakdown(
  result: MissionResult,
  timeLimit: number,
): ScoreBreakdownItem[] {
  const timeBonus = result.completed
    ? Math.round(
        Math.max(0, (timeLimit - result.timeElapsed) / timeLimit) * 2000,
      )
    : 0;
  const driftBonus = Math.round(result.maxDriftAngle * 15);
  const collisionPenalty = result.collisions * 200;
  const fuelEfficiency = Math.round(
    (1 - Math.min(1, result.timeElapsed / timeLimit)) * 800,
  );

  return [
    {
      id: "base",
      label: "Base Score",
      value:
        result.score -
        timeBonus +
        collisionPenalty -
        driftBonus -
        fuelEfficiency,
      positive: true,
      detail: "Mission performance",
    },
    {
      id: "time",
      label: "Time Bonus",
      value: timeBonus,
      positive: true,
      detail: `Finished with ${Math.max(0, timeLimit - result.timeElapsed).toFixed(0)}s remaining`,
    },
    {
      id: "drift",
      label: "Drift Bonus",
      value: driftBonus,
      positive: true,
      detail: `Max drift angle: ${result.maxDriftAngle.toFixed(0)}°`,
    },
    {
      id: "collision",
      label: "Collision Penalty",
      value: -collisionPenalty,
      positive: collisionPenalty === 0,
      detail: `${result.collisions} collision${result.collisions !== 1 ? "s" : ""}`,
    },
    {
      id: "fuel",
      label: "Fuel Efficiency",
      value: fuelEfficiency,
      positive: true,
      detail: "Economy bonus",
    },
  ];
}

function StarRating({ stars }: { stars: 0 | 1 | 2 | 3 }) {
  return (
    <div className="flex gap-2 justify-center" data-ocid="star-rating">
      {[1, 2, 3].map((n) => (
        <motion.div
          key={n}
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{
            delay: 0.5 + n * 0.15,
            type: "spring",
            stiffness: 280,
            damping: 18,
          }}
        >
          <Star
            className={`w-10 h-10 transition-smooth ${
              n <= stars
                ? "text-yellow-400 fill-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]"
                : "text-muted/50"
            }`}
          />
        </motion.div>
      ))}
    </div>
  );
}

export function MissionResultsPage() {
  const navigate = useNavigate();
  const { lastResult, currentMission, startMission, returnToMenu } =
    useGameStore((s) => ({
      lastResult: s.lastResult,
      currentMission: s.currentMission,
      startMission: s.startMission,
      returnToMenu: s.returnToMenu,
    }));

  // Redirect if no result
  useEffect(() => {
    if (!lastResult) {
      navigate({ to: "/" });
    }
  }, [lastResult, navigate]);

  const breakdown = useMemo(() => {
    if (!lastResult || !currentMission) return [];
    return computeBreakdown(lastResult, currentMission.timeLimit);
  }, [lastResult, currentMission]);

  if (!lastResult || !currentMission) return null;

  const isPass = lastResult.completed;
  const timeElapsedMins = Math.floor(lastResult.timeElapsed / 60);
  const timeElapsedSecs = Math.floor(lastResult.timeElapsed % 60);

  const handleRetry = () => {
    startMission(currentMission);
    navigate({ to: "/game" });
  };

  const handleContinue = () => {
    returnToMenu();
    navigate({ to: "/" });
  };

  return (
    <div
      className="flex flex-col h-full w-full overflow-hidden bg-background"
      data-ocid="results-page"
    >
      {/* Scanlines */}
      <div className="absolute inset-0 scanlines pointer-events-none z-0" />

      <div className="relative z-10 flex-1 overflow-auto flex flex-col">
        {/* Pass/Fail Banner */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className={`flex-shrink-0 px-6 py-8 text-center border-b border-border ${
            isPass ? "bg-accent/5" : "bg-destructive/5"
          }`}
          data-ocid="results-banner"
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              delay: 0.15,
              type: "spring",
              stiffness: 240,
              damping: 20,
            }}
            className="flex justify-center mb-3"
          >
            {isPass ? (
              <CheckCircle2 className="w-14 h-14 text-accent drop-shadow-[0_0_16px_oklch(var(--accent)/0.6)]" />
            ) : (
              <XCircle className="w-14 h-14 text-destructive drop-shadow-[0_0_16px_oklch(var(--destructive)/0.6)]" />
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h1
              className={`font-display font-bold text-4xl tracking-tight mb-1 ${isPass ? "text-accent" : "text-destructive"}`}
            >
              {isPass ? "MISSION" : "MISSION"}
            </h1>
            <h2
              className={`font-display font-bold text-5xl tracking-tight ${isPass ? "text-foreground" : "text-muted-foreground"}`}
            >
              {isPass ? "COMPLETE" : "FAILED"}
            </h2>
            <p className="font-mono text-sm text-muted-foreground mt-2 tracking-widest">
              {currentMission.title.toUpperCase()}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="mt-5"
          >
            <StarRating stars={lastResult.stars} />
          </motion.div>
        </motion.div>

        {/* Content */}
        <div className="flex-1 p-6">
          <div className="max-w-lg mx-auto space-y-6">
            {/* Final score */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mission-card text-center shadow-hud-glow"
            >
              <p className="hud-label mb-1">FINAL SCORE</p>
              <p className="font-mono font-bold text-5xl text-accent leading-none tracking-tight">
                {lastResult.score.toLocaleString()}
              </p>
              <div className="flex justify-center gap-6 mt-4 pt-4 border-t border-border">
                <div className="text-center">
                  <p className="hud-label">TIME</p>
                  <p className="font-mono font-bold text-foreground text-sm">
                    {String(timeElapsedMins).padStart(2, "0")}:
                    {String(timeElapsedSecs).padStart(2, "0")}
                  </p>
                </div>
                <div className="text-center">
                  <p className="hud-label">TOP SPEED</p>
                  <p className="font-mono font-bold text-foreground text-sm">
                    {Math.round(lastResult.topSpeed)} KMH
                  </p>
                </div>
                <div className="text-center">
                  <p className="hud-label">COLLISIONS</p>
                  <p
                    className={`font-mono font-bold text-sm ${lastResult.collisions > 0 ? "text-destructive" : "text-foreground"}`}
                  >
                    {lastResult.collisions}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Score breakdown */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <div className="flex items-center gap-2 mb-3">
                <Trophy className="w-4 h-4 text-accent" />
                <h3 className="font-display font-semibold text-foreground text-sm uppercase tracking-widest">
                  Score Breakdown
                </h3>
              </div>
              <div className="space-y-2">
                {breakdown.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.65 + idx * 0.07 }}
                    className="mission-card flex items-center justify-between py-3"
                    data-ocid="score-item"
                  >
                    <div>
                      <p className="font-body text-sm text-foreground font-medium">
                        {item.label}
                      </p>
                      <p className="hud-label mt-0.5">{item.detail}</p>
                    </div>
                    <span
                      className={`font-mono font-bold text-sm tabular-nums ${
                        item.value === 0
                          ? "text-muted-foreground"
                          : item.positive
                            ? "text-accent"
                            : "text-destructive"
                      }`}
                    >
                      {item.value >= 0 ? "+" : ""}
                      {item.value.toLocaleString()}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Stats badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="flex flex-wrap gap-2"
            >
              <Badge
                variant="outline"
                className="font-mono text-xs gap-1.5 text-muted-foreground border-muted-foreground/30"
              >
                <Clock className="w-3 h-3" />
                {String(timeElapsedMins).padStart(2, "0")}:
                {String(timeElapsedSecs).padStart(2, "0")}
              </Badge>
              <Badge
                variant="outline"
                className="font-mono text-xs gap-1.5 text-secondary border-secondary/30"
              >
                <Zap className="w-3 h-3" />
                DRIFT {lastResult.maxDriftAngle.toFixed(0)}°
              </Badge>
              {lastResult.collisions === 0 && (
                <Badge
                  variant="outline"
                  className="font-mono text-xs gap-1.5 text-emerald-400 border-emerald-400/30"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  CLEAN RUN
                </Badge>
              )}
              <Badge
                variant="outline"
                className="font-mono text-xs gap-1.5 text-accent border-accent/30"
              >
                <Star className="w-3 h-3" />
                {lastResult.stars} STAR{lastResult.stars !== 1 ? "S" : ""}
              </Badge>
            </motion.div>
          </div>
        </div>

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
          className="flex-shrink-0 p-6 border-t border-border bg-card flex gap-3"
        >
          <Button
            variant="outline"
            className="flex-1 font-mono text-xs tracking-widest border-border text-muted-foreground hover:border-accent/40 hover:text-foreground transition-smooth"
            onClick={handleRetry}
            data-ocid="btn-retry"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            RETRY
          </Button>
          <Button
            className="flex-1 font-mono text-xs tracking-widest bg-accent hover:bg-accent/90 text-accent-foreground font-bold shadow-hud-glow transition-smooth"
            onClick={handleContinue}
            data-ocid="btn-continue"
          >
            CONTINUE
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
