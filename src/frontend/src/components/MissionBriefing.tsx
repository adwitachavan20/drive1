import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { MissionConfig } from "@/types/game";
import {
  ChevronRight,
  Clock,
  Star,
  Target,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const DIFFICULTY_COLORS = {
  easy: "text-emerald-400 border-emerald-400/40 bg-emerald-400/10",
  medium: "text-yellow-400 border-yellow-400/40 bg-yellow-400/10",
  hard: "text-orange-400 border-orange-400/40 bg-orange-400/10",
  extreme: "text-red-400 border-red-400/40 bg-red-400/10",
};

const MISSION_TYPE_ICONS: Record<string, string> = {
  race: "🏁",
  drift: "💨",
  delivery: "📦",
  pursuit: "🚔",
  time_attack: "⏱",
};

interface MissionBriefingProps {
  mission: MissionConfig | null;
  onStart: (mission: MissionConfig) => void;
  onClose: () => void;
}

export function MissionBriefing({
  mission,
  onStart,
  onClose,
}: MissionBriefingProps) {
  return (
    <AnimatePresence>
      {mission && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-background/80 backdrop-blur-sm z-40"
            onClick={onClose}
            onKeyDown={(e) => e.key === "Escape" && onClose()}
            role="button"
            tabIndex={-1}
            data-ocid="briefing-backdrop"
          />

          {/* Modal */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="absolute inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <dialog
              open
              className="w-full max-w-md bg-card border border-border rounded-sm shadow-hud-glow pointer-events-auto overflow-hidden m-0 p-0"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
              data-ocid="briefing-modal"
            >
              {/* Top accent bar */}
              <div className="h-0.5 bg-gradient-to-r from-transparent via-accent to-transparent" />

              {/* Header */}
              <div className="flex items-start justify-between p-5 pb-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-accent/10 border border-accent/30 rounded-sm flex items-center justify-center text-xl flex-shrink-0">
                    {MISSION_TYPE_ICONS[mission.type]}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <h2 className="font-display font-bold text-foreground text-lg leading-none">
                        {mission.title.toUpperCase()}
                      </h2>
                    </div>
                    <Badge
                      variant="outline"
                      className={`text-xs font-mono ${DIFFICULTY_COLORS[mission.difficulty]}`}
                    >
                      {mission.difficulty.toUpperCase()}
                    </Badge>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-smooth rounded-sm hover:bg-muted/50 flex-shrink-0"
                  data-ocid="briefing-close"
                  aria-label="Close briefing"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 space-y-5">
                {/* Description */}
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {mission.description}
                </p>

                {/* Objectives */}
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <Target className="w-3.5 h-3.5 text-accent" />
                    <span className="hud-label">OBJECTIVES</span>
                  </div>
                  <ul className="space-y-1.5">
                    {mission.objectives.map((obj) => (
                      <li
                        key={obj}
                        className="flex items-start gap-2 text-sm text-foreground"
                      >
                        <span className="text-accent mt-0.5 flex-shrink-0">
                          ▸
                        </span>
                        <span className="min-w-0">{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-background border border-border rounded-sm p-3">
                    <div className="flex items-center gap-1 mb-1">
                      <Clock className="w-3 h-3 text-muted-foreground" />
                      <p className="hud-label">TIME LIMIT</p>
                    </div>
                    <p className="font-mono font-bold text-foreground text-sm">
                      {Math.floor(mission.timeLimit / 60)}:
                      {String(mission.timeLimit % 60).padStart(2, "0")}
                    </p>
                  </div>
                  <div className="bg-background border border-border rounded-sm p-3">
                    <div className="flex items-center gap-1 mb-1">
                      <Star className="w-3 h-3 text-muted-foreground" />
                      <p className="hud-label">TARGET</p>
                    </div>
                    <p className="font-mono font-bold text-accent text-sm">
                      {mission.targetScore.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-background border border-border rounded-sm p-3">
                    <div className="flex items-center gap-1 mb-1">
                      <Trophy className="w-3 h-3 text-muted-foreground" />
                      <p className="hud-label">REWARD</p>
                    </div>
                    <p className="font-mono font-bold text-secondary text-sm">
                      ¢{mission.reward.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Difficulty meter */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-accent" />
                      <span className="hud-label">DIFFICULTY</span>
                    </div>
                    <span
                      className={`font-mono text-xs font-bold ${DIFFICULTY_COLORS[mission.difficulty].split(" ")[0]}`}
                    >
                      {mission.difficulty.toUpperCase()}
                    </span>
                  </div>
                  <div className="gauge-bar h-1.5">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        mission.difficulty === "easy"
                          ? "w-1/4 bg-emerald-400"
                          : mission.difficulty === "medium"
                            ? "w-2/4 bg-yellow-400"
                            : mission.difficulty === "hard"
                              ? "w-3/4 bg-orange-400"
                              : "w-full bg-red-400"
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Footer actions */}
              <div className="px-5 pb-5 flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 font-mono text-xs tracking-widest border-border text-muted-foreground hover:border-accent/40 hover:text-foreground transition-smooth"
                  onClick={onClose}
                  data-ocid="briefing-cancel"
                >
                  CANCEL
                </Button>
                <Button
                  className="flex-1 font-mono text-xs tracking-widest bg-accent hover:bg-accent/90 text-accent-foreground font-bold shadow-hud-glow transition-smooth"
                  onClick={() => onStart(mission)}
                  data-ocid="briefing-start"
                >
                  START MISSION <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </dialog>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
