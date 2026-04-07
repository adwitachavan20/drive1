import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useGameStore } from "@/store/gameStore";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Car,
  CheckCircle2,
  RotateCcw,
  Star,
  Target,
  Trophy,
  XCircle,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";

const RANK_COLORS: Record<string, string> = {
  "Street Rookie": "text-muted-foreground",
  "City Racer": "text-accent",
  "Night Drifter": "text-secondary",
  "Urban Legend": "text-yellow-400",
};

const RANK_THRESHOLDS = [
  { stars: 0, rank: "Street Rookie" },
  { stars: 3, rank: "City Racer" },
  { stars: 7, rank: "Night Drifter" },
  { stars: 12, rank: "Urban Legend" },
];

function getRankProgress(stars: number) {
  const current =
    [...RANK_THRESHOLDS].reverse().find((r) => stars >= r.stars) ??
    RANK_THRESHOLDS[0];
  const nextIdx = RANK_THRESHOLDS.findIndex((r) => r.rank === current.rank) + 1;
  const next = RANK_THRESHOLDS[nextIdx];
  if (!next) return { current, pct: 100, starsToNext: 0, next: null };
  const pct = ((stars - current.stars) / (next.stars - current.stars)) * 100;
  return { current, next, pct, starsToNext: next.stars - stars };
}

export function CareerPage() {
  const navigate = useNavigate();
  const career = useGameStore((s) => s.career);
  const missions = useGameStore((s) => s.missions);
  const lastResult = useGameStore((s) => s.lastResult);
  const resetCareer = useGameStore((s) => s.resetCareer);

  const rankProgress = getRankProgress(career.totalStars);
  const rankColor = RANK_COLORS[career.rank] ?? "text-foreground";

  const completionPct =
    career.totalMissions > 0
      ? Math.round((career.completedMissions / career.totalMissions) * 100)
      : 0;

  const overallStats = [
    {
      id: "currency",
      label: "CURRENCY",
      value: `¢${career.currency.toLocaleString()}`,
      icon: <Zap className="w-4 h-4" />,
      color: "text-secondary",
    },
    {
      id: "missions",
      label: "MISSIONS",
      value: `${career.completedMissions}/${career.totalMissions}`,
      icon: <Target className="w-4 h-4" />,
      color: "text-accent",
    },
    {
      id: "score",
      label: "TOTAL SCORE",
      value: career.totalScore.toLocaleString(),
      icon: <Trophy className="w-4 h-4" />,
      color: "text-accent",
    },
    {
      id: "stars",
      label: "STARS",
      value: `${career.totalStars}/15`,
      icon: <Star className="w-4 h-4" />,
      color: "text-yellow-400",
    },
  ];

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4 flex-shrink-0 flex items-center justify-between shadow-hud-inner">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate({ to: "/" })}
            data-ocid="btn-back"
            className="text-muted-foreground hover:text-foreground font-mono text-xs tracking-wider"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> BACK
          </Button>
          <div className="w-px h-5 bg-border" />
          <Trophy className="w-4 h-4 text-accent" />
          <h1 className="font-display font-bold text-foreground text-base tracking-tight">
            CAREER PROGRESS
          </h1>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={resetCareer}
          data-ocid="btn-reset"
          className="border-destructive/30 text-destructive hover:bg-destructive/10 font-mono text-xs tracking-wider"
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> RESET
        </Button>
      </header>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Stats overview */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            {overallStats.map((stat) => (
              <div
                key={stat.id}
                className="mission-card flex flex-col gap-2 shadow-hud-inner"
              >
                <div className={`flex items-center gap-1.5 ${stat.color}`}>
                  {stat.icon}
                  <p className="hud-label">{stat.label}</p>
                </div>
                <p
                  className={`font-mono font-bold text-2xl leading-none ${stat.color}`}
                >
                  {stat.value}
                </p>
              </div>
            ))}
          </motion.div>

          {/* Rank progress */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mission-card shadow-hud-glow"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-accent/10 border border-accent/30 rounded-sm flex items-center justify-center">
                <Car className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="hud-label">CURRENT RANK</p>
                <p
                  className={`font-display font-bold text-xl leading-none ${rankColor}`}
                >
                  {career.rank.toUpperCase()}
                </p>
              </div>
              {rankProgress.next && (
                <div className="ml-auto text-right">
                  <p className="hud-label">NEXT RANK</p>
                  <p className="font-mono font-bold text-muted-foreground text-sm">
                    {rankProgress.next.rank.toUpperCase()}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {rankProgress.starsToNext} stars away
                  </p>
                </div>
              )}
            </div>
            <div className="space-y-1">
              <div className="flex justify-between items-center mb-1">
                <span className="hud-label">RANK PROGRESS</span>
                <span className="font-mono text-xs text-accent">
                  {Math.round(rankProgress.pct)}%
                </span>
              </div>
              <div className="gauge-bar h-2">
                <motion.div
                  className="gauge-fill"
                  initial={{ width: "0%" }}
                  animate={{ width: `${rankProgress.pct}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                />
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-border flex gap-2 flex-wrap">
              {RANK_THRESHOLDS.map((r) => (
                <Badge
                  key={r.rank}
                  variant="outline"
                  className={`font-mono text-xs ${
                    career.totalStars >= r.stars
                      ? `${RANK_COLORS[r.rank]} border-current/30`
                      : "text-muted-foreground border-muted-foreground/20"
                  }`}
                >
                  {r.rank} ({r.stars}★)
                </Badge>
              ))}
            </div>
          </motion.div>

          {/* Mission history */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold text-foreground text-sm uppercase tracking-widest">
                Mission History
              </h2>
              <span className="hud-label">{completionPct}% COMPLETE</span>
            </div>

            <div className="space-y-2">
              {missions.map((mission, idx) => {
                // Use lastResult from the store for the most recently played mission
                const result =
                  lastResult?.missionId === mission.id ? lastResult : null;
                const isCompleted = result?.completed ?? false;
                const stars: 0 | 1 | 2 | 3 = result?.stars ?? 0;

                return (
                  <motion.div
                    key={mission.id}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + idx * 0.05 }}
                    className="mission-card flex items-center gap-4"
                    data-ocid="mission-record"
                  >
                    {/* Status icon */}
                    <div className="flex-shrink-0 w-10 h-10 rounded-sm border border-border flex items-center justify-center">
                      {!mission.unlocked ? (
                        <span className="text-lg">🔒</span>
                      ) : isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-accent" />
                      ) : (
                        <XCircle className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-display font-semibold text-foreground text-sm truncate">
                          {mission.title}
                        </p>
                        <Badge
                          variant="outline"
                          className="text-xs capitalize text-muted-foreground border-muted-foreground/30"
                        >
                          {mission.type}
                        </Badge>
                        {!mission.unlocked && (
                          <Badge
                            variant="outline"
                            className="text-xs text-muted-foreground border-muted-foreground/20"
                          >
                            LOCKED
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">
                        {mission.description}
                      </p>

                      {/* Per-mission score if available */}
                      {result && (
                        <p className="font-mono text-xs text-accent mt-1 font-bold">
                          {result.score.toLocaleString()} pts
                        </p>
                      )}
                    </div>

                    <div className="flex-shrink-0 text-right space-y-1">
                      {/* Star rating */}
                      <div className="flex gap-0.5 justify-end">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={`${mission.id}-star-${n}`}
                            className={`w-3.5 h-3.5 ${n <= stars ? "text-yellow-400 fill-yellow-400" : "text-muted"}`}
                          />
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground font-mono">
                        ¢{mission.reward.toLocaleString()}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Garage */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <h2 className="font-display font-semibold text-foreground text-sm uppercase tracking-widest mb-4">
              Garage
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[
                { id: "sedan_01", name: "Sedan 01", emoji: "🚗" },
                { id: "coupe_02", name: "Coupe 02", emoji: "🏎️" },
                { id: "sports_03", name: "Sports 03", emoji: "🚀" },
              ].map((car) => {
                const unlocked = career.unlockedCars.includes(car.id);
                return (
                  <div
                    key={car.id}
                    className={`mission-card text-center transition-smooth ${unlocked ? "border-accent/30 shadow-hud-glow" : "opacity-40"}`}
                    data-ocid="car-card"
                  >
                    <div className="text-4xl mb-2">{car.emoji}</div>
                    <p className="font-mono font-bold text-sm text-foreground tracking-wider">
                      {car.name.toUpperCase()}
                    </p>
                    <Badge
                      variant="outline"
                      className={`mt-1 text-xs font-mono ${unlocked ? "text-accent border-accent/30" : "text-muted-foreground"}`}
                    >
                      {unlocked ? "OWNED" : "LOCKED"}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-card border-t border-border px-6 py-3 text-center flex-shrink-0">
        <p className="text-xs text-muted-foreground font-mono">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline transition-smooth"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
