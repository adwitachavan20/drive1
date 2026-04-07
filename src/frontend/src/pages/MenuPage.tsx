import { MissionBriefing } from "@/components/MissionBriefing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useGameStore } from "@/store/gameStore";
import type { MissionConfig } from "@/types/game";
import { useNavigate } from "@tanstack/react-router";
import { Car, ChevronRight, Gamepad2, Star, Trophy, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useShallow } from "zustand/react/shallow";

const DIFFICULTY_COLORS = {
  easy: "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
  medium: "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
  hard: "text-orange-400 border-orange-400/30 bg-orange-400/10",
  extreme: "text-red-400 border-red-400/30 bg-red-400/10",
};

const MISSION_TYPE_ICONS: Record<string, string> = {
  race: "🏁",
  drift: "💨",
  delivery: "📦",
  pursuit: "🚔",
  time_attack: "⏱",
};

const CONTROL_HINTS = [
  { key: "W / ↑", label: "GAS" },
  { key: "S / ↓", label: "BRAKE" },
  { key: "A/D / ←→", label: "STEER" },
  { key: "SPACE", label: "DRIFT" },
  { key: "ESC", label: "PAUSE" },
];

function MissionCard({
  mission,
  onSelect,
}: { mission: MissionConfig; onSelect: () => void }) {
  const isLocked = !mission.unlocked;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={!isLocked ? { scale: 1.01, y: -1 } : {}}
      className={`mission-card relative overflow-hidden transition-smooth ${isLocked ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:border-accent/50 hover:shadow-hud-glow"}`}
      onClick={!isLocked ? onSelect : undefined}
      data-ocid="mission-card"
    >
      {!isLocked && (
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-accent to-transparent" />
      )}
      <div className="flex items-start gap-4">
        <div className="text-3xl flex-shrink-0 mt-1">
          {MISSION_TYPE_ICONS[mission.type]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h3 className="font-display font-semibold text-foreground text-base">
              {mission.title}
            </h3>
            {isLocked && (
              <Badge
                variant="outline"
                className="text-muted-foreground border-muted-foreground/30 text-xs"
              >
                LOCKED
              </Badge>
            )}
            <Badge
              className={`text-xs border ${DIFFICULTY_COLORS[mission.difficulty]}`}
              variant="outline"
            >
              {mission.difficulty.toUpperCase()}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {mission.description}
          </p>
          <div className="flex items-center justify-between">
            <div className="flex gap-3">
              <span className="hud-label">
                TIME{" "}
                <span className="text-foreground">
                  {Math.floor(mission.timeLimit / 60)}:
                  {String(mission.timeLimit % 60).padStart(2, "0")}
                </span>
              </span>
              <span className="hud-label">
                REWARD{" "}
                <span className="text-secondary">
                  ¢{mission.reward.toLocaleString()}
                </span>
              </span>
            </div>
            {!isLocked && (
              <div className="flex items-center gap-1 text-accent text-xs font-mono font-bold tracking-wider">
                BRIEFING <ChevronRight className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function MenuPage() {
  const navigate = useNavigate();
  const [briefingMission, setBriefingMission] = useState<MissionConfig | null>(
    null,
  );

  const { missions, career, startMission } = useGameStore(
    useShallow((s) => ({
      missions: s.missions,
      career: s.career,
      startMission: s.startMission,
    })),
  );

  const handleMissionStart = (mission: MissionConfig) => {
    setBriefingMission(null);
    startMission(mission);
    navigate({ to: "/game" });
  };

  return (
    <div className="relative flex flex-col h-full w-full overflow-hidden bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4 flex-shrink-0 flex items-center justify-between shadow-hud-inner">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-accent rounded-sm flex items-center justify-center shadow-hud-glow">
            <Car className="w-4 h-4 text-background" />
          </div>
          <div>
            <h1 className="font-display font-bold text-foreground text-lg leading-none tracking-tight">
              DR. DRIVE
            </h1>
            <p className="text-xs text-muted-foreground font-mono tracking-widest">
              STREET RACING SIM
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="hud-label">CURRENCY</p>
            <p className="font-mono font-bold text-secondary text-sm">
              ¢{career.currency.toLocaleString()}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate({ to: "/career" })}
            data-ocid="nav-career"
            className="border-border text-muted-foreground hover:border-accent/50 hover:text-accent transition-smooth font-mono text-xs"
          >
            <Trophy className="w-3.5 h-3.5 mr-1.5" /> CAREER
          </Button>
        </div>
      </header>

      <div className="flex-1 overflow-auto flex flex-col lg:flex-row gap-0">
        {/* Hero section */}
        <div className="lg:w-2/5 bg-muted/20 border-r border-border p-8 flex flex-col justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-secondary/5 pointer-events-none" />
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-4 h-4 text-accent animate-pulse" />
              <span className="hud-label">NIGHT RACING SIM</span>
            </div>
            <h2 className="font-display font-bold text-5xl text-foreground leading-tight mb-1">
              NIGHT
            </h2>
            <h2 className="font-display font-bold text-5xl text-accent leading-tight mb-4">
              RACING
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              Realistic physics. Rain-slicked streets. Pure adrenaline. Master
              drift combos, evade pursuit, and claim the top rank.
            </p>

            {/* Career stats */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              {[
                { label: "RANK", value: career.rank.toUpperCase(), sub: "" },
                {
                  label: "MISSIONS",
                  value: `${career.completedMissions}/${career.totalMissions}`,
                  sub: "",
                },
                { label: "STARS", value: `${career.totalStars}`, sub: "/ 15" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-card border border-border rounded-sm p-3 shadow-hud-inner"
                >
                  <p className="hud-label mb-1">{stat.label}</p>
                  <p className="font-mono font-bold text-accent text-base leading-none">
                    {stat.value}
                    <span className="text-muted-foreground text-xs">
                      {stat.sub}
                    </span>
                  </p>
                </div>
              ))}
            </div>

            {/* Star display */}
            <div className="flex items-center gap-1">
              {["s1", "s2", "s3", "s4", "s5"].map((sid, i) => (
                <Star
                  key={sid}
                  className={`w-4 h-4 ${i < Math.min(5, career.totalStars) ? "text-yellow-400 fill-yellow-400" : "text-muted"}`}
                />
              ))}
              <span className="text-xs text-muted-foreground ml-1 font-mono">
                {career.totalStars} STARS TOTAL
              </span>
            </div>

            {/* Controls hint */}
            <div className="mt-6 pt-5 border-t border-border">
              <div className="flex items-center gap-1.5 mb-2">
                <Gamepad2 className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="hud-label">CONTROLS</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CONTROL_HINTS.map((hint) => (
                  <div
                    key={hint.key}
                    className="flex items-center gap-1 bg-card border border-border rounded-sm px-1.5 py-1"
                  >
                    <kbd className="font-mono text-[9px] text-accent">
                      {hint.key}
                    </kbd>
                    <span className="font-mono text-[9px] text-muted-foreground uppercase tracking-wider">
                      {hint.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Mission list */}
        <div className="flex-1 p-6 overflow-auto">
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-foreground text-sm uppercase tracking-widest">
                Select Mission
              </h3>
              <span className="hud-label">
                {missions.filter((m) => m.unlocked).length} UNLOCKED
              </span>
            </div>
            {missions.map((mission, idx) => (
              <motion.div
                key={mission.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.06 }}
              >
                <MissionCard
                  mission={mission}
                  onSelect={() => setBriefingMission(mission)}
                />
              </motion.div>
            ))}
          </div>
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

      {/* Mission Briefing Modal */}
      <MissionBriefing
        mission={briefingMission}
        onStart={handleMissionStart}
        onClose={() => setBriefingMission(null)}
      />
    </div>
  );
}
