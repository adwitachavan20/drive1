import { Button } from "@/components/ui/button";
import { Home, Pause, Play, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface PauseScreenProps {
  isVisible: boolean;
  missionTitle: string;
  score: number;
  timer: number;
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
}

export function PauseScreen({
  isVisible,
  missionTitle,
  score,
  timer,
  onResume,
  onRestart,
  onQuit,
}: PauseScreenProps) {
  const mins = Math.floor(timer / 60);
  const secs = Math.floor(timer % 60);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="pause-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-sm"
          data-ocid="pause-overlay"
        >
          {/* Scanline overlay */}
          <div className="absolute inset-0 scanlines pointer-events-none" />

          <motion.div
            initial={{ scale: 0.92, y: 24 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.92, y: 24 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="w-full max-w-sm mx-4"
          >
            {/* Card */}
            <div className="bg-card border border-border rounded-sm shadow-hud-glow overflow-hidden">
              {/* Accent top bar */}
              <div className="h-0.5 bg-gradient-to-r from-transparent via-accent to-transparent" />

              {/* Header */}
              <div className="p-6 pb-4 text-center border-b border-border">
                <div className="w-12 h-12 bg-accent/10 border border-accent/30 rounded-sm flex items-center justify-center mx-auto mb-3">
                  <Pause className="w-6 h-6 text-accent" />
                </div>
                <h2 className="font-display font-bold text-foreground text-2xl tracking-tight mb-1">
                  PAUSED
                </h2>
                <p className="font-mono text-xs text-muted-foreground tracking-widest">
                  {missionTitle.toUpperCase()}
                </p>
              </div>

              {/* Current stats */}
              <div className="px-6 py-4 grid grid-cols-2 gap-3 border-b border-border">
                <div className="bg-background border border-border rounded-sm p-3">
                  <p className="hud-label mb-1">ELAPSED</p>
                  <p className="font-mono font-bold text-foreground text-base leading-none">
                    {String(mins).padStart(2, "0")}:
                    {String(secs).padStart(2, "0")}
                  </p>
                </div>
                <div className="bg-background border border-border rounded-sm p-3">
                  <p className="hud-label mb-1">SCORE</p>
                  <p className="font-mono font-bold text-accent text-base leading-none">
                    {score.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="p-6 space-y-3">
                <Button
                  className="w-full font-mono text-sm tracking-widest bg-accent hover:bg-accent/90 text-accent-foreground font-bold shadow-hud-glow transition-smooth"
                  onClick={onResume}
                  data-ocid="pause-resume"
                >
                  <Play className="w-4 h-4 mr-2" />
                  RESUME
                </Button>
                <Button
                  variant="outline"
                  className="w-full font-mono text-sm tracking-widest border-secondary/40 text-secondary hover:bg-secondary/10 hover:border-secondary/60 transition-smooth"
                  onClick={onRestart}
                  data-ocid="pause-restart"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  RESTART
                </Button>
                <Button
                  variant="ghost"
                  className="w-full font-mono text-sm tracking-widest text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-smooth"
                  onClick={onQuit}
                  data-ocid="pause-quit"
                >
                  <Home className="w-4 h-4 mr-2" />
                  QUIT TO MENU
                </Button>
              </div>
            </div>

            {/* Tip */}
            <p className="text-center font-mono text-xs text-muted-foreground mt-4 tracking-widest">
              PRESS ESC TO RESUME
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
