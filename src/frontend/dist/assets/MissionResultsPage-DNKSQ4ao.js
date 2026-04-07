import { u as useNavigate, r as reactExports, j as jsxRuntimeExports } from "./index-DQ6GNeSe.js";
import { m as motion, T as Trophy, B as Badge, Z as Zap } from "./proxy-CzOTSdsu.js";
import { u as useGameStore, S as Star, B as Button } from "./gameStore-BjJ1tPL_.js";
import { C as CircleCheck, a as CircleX } from "./circle-x-D5EW_zuI.js";
import { C as Clock } from "./clock-BeHLA3o8.js";
import { R as RotateCcw } from "./rotate-ccw-P4Wm1NzV.js";
import { C as ChevronRight } from "./chevron-right-CsJWmVlq.js";
function computeBreakdown(result, timeLimit) {
  const timeBonus = result.completed ? Math.round(
    Math.max(0, (timeLimit - result.timeElapsed) / timeLimit) * 2e3
  ) : 0;
  const driftBonus = Math.round(result.maxDriftAngle * 15);
  const collisionPenalty = result.collisions * 200;
  const fuelEfficiency = Math.round(
    (1 - Math.min(1, result.timeElapsed / timeLimit)) * 800
  );
  return [
    {
      id: "base",
      label: "Base Score",
      value: result.score - timeBonus + collisionPenalty - driftBonus - fuelEfficiency,
      positive: true,
      detail: "Mission performance"
    },
    {
      id: "time",
      label: "Time Bonus",
      value: timeBonus,
      positive: true,
      detail: `Finished with ${Math.max(0, timeLimit - result.timeElapsed).toFixed(0)}s remaining`
    },
    {
      id: "drift",
      label: "Drift Bonus",
      value: driftBonus,
      positive: true,
      detail: `Max drift angle: ${result.maxDriftAngle.toFixed(0)}°`
    },
    {
      id: "collision",
      label: "Collision Penalty",
      value: -collisionPenalty,
      positive: collisionPenalty === 0,
      detail: `${result.collisions} collision${result.collisions !== 1 ? "s" : ""}`
    },
    {
      id: "fuel",
      label: "Fuel Efficiency",
      value: fuelEfficiency,
      positive: true,
      detail: "Economy bonus"
    }
  ];
}
function StarRating({ stars }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-2 justify-center", "data-ocid": "star-rating", children: [1, 2, 3].map((n) => /* @__PURE__ */ jsxRuntimeExports.jsx(
    motion.div,
    {
      initial: { scale: 0, rotate: -30 },
      animate: { scale: 1, rotate: 0 },
      transition: {
        delay: 0.5 + n * 0.15,
        type: "spring",
        stiffness: 280,
        damping: 18
      },
      children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        Star,
        {
          className: `w-10 h-10 transition-smooth ${n <= stars ? "text-yellow-400 fill-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]" : "text-muted/50"}`
        }
      )
    },
    n
  )) });
}
function MissionResultsPage() {
  const navigate = useNavigate();
  const { lastResult, currentMission, startMission, returnToMenu } = useGameStore((s) => ({
    lastResult: s.lastResult,
    currentMission: s.currentMission,
    startMission: s.startMission,
    returnToMenu: s.returnToMenu
  }));
  reactExports.useEffect(() => {
    if (!lastResult) {
      navigate({ to: "/" });
    }
  }, [lastResult, navigate]);
  const breakdown = reactExports.useMemo(() => {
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
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "flex flex-col h-full w-full overflow-hidden bg-background",
      "data-ocid": "results-page",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "absolute inset-0 scanlines pointer-events-none z-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative z-10 flex-1 overflow-auto flex flex-col", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            motion.div,
            {
              initial: { opacity: 0, y: -30 },
              animate: { opacity: 1, y: 0 },
              transition: { duration: 0.4 },
              className: `flex-shrink-0 px-6 py-8 text-center border-b border-border ${isPass ? "bg-accent/5" : "bg-destructive/5"}`,
              "data-ocid": "results-banner",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  motion.div,
                  {
                    initial: { scale: 0.5, opacity: 0 },
                    animate: { scale: 1, opacity: 1 },
                    transition: {
                      delay: 0.15,
                      type: "spring",
                      stiffness: 240,
                      damping: 20
                    },
                    className: "flex justify-center mb-3",
                    children: isPass ? /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-14 h-14 text-accent drop-shadow-[0_0_16px_oklch(var(--accent)/0.6)]" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(CircleX, { className: "w-14 h-14 text-destructive drop-shadow-[0_0_16px_oklch(var(--destructive)/0.6)]" })
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  motion.div,
                  {
                    initial: { opacity: 0, y: 10 },
                    animate: { opacity: 1, y: 0 },
                    transition: { delay: 0.3 },
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "h1",
                        {
                          className: `font-display font-bold text-4xl tracking-tight mb-1 ${isPass ? "text-accent" : "text-destructive"}`,
                          children: isPass ? "MISSION" : "MISSION"
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "h2",
                        {
                          className: `font-display font-bold text-5xl tracking-tight ${isPass ? "text-foreground" : "text-muted-foreground"}`,
                          children: isPass ? "COMPLETE" : "FAILED"
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono text-sm text-muted-foreground mt-2 tracking-widest", children: currentMission.title.toUpperCase() })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  motion.div,
                  {
                    initial: { opacity: 0 },
                    animate: { opacity: 1 },
                    transition: { delay: 0.45 },
                    className: "mt-5",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(StarRating, { stars: lastResult.stars })
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 p-6", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-lg mx-auto space-y-6", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              motion.div,
              {
                initial: { opacity: 0, y: 16 },
                animate: { opacity: 1, y: 0 },
                transition: { delay: 0.5 },
                className: "mission-card text-center shadow-hud-glow",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "hud-label mb-1", children: "FINAL SCORE" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono font-bold text-5xl text-accent leading-none tracking-tight", children: lastResult.score.toLocaleString() }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-center gap-6 mt-4 pt-4 border-t border-border", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "hud-label", children: "TIME" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-mono font-bold text-foreground text-sm", children: [
                        String(timeElapsedMins).padStart(2, "0"),
                        ":",
                        String(timeElapsedSecs).padStart(2, "0")
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "hud-label", children: "TOP SPEED" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-mono font-bold text-foreground text-sm", children: [
                        Math.round(lastResult.topSpeed),
                        " KMH"
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "hud-label", children: "COLLISIONS" }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "p",
                        {
                          className: `font-mono font-bold text-sm ${lastResult.collisions > 0 ? "text-destructive" : "text-foreground"}`,
                          children: lastResult.collisions
                        }
                      )
                    ] })
                  ] })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              motion.div,
              {
                initial: { opacity: 0, y: 16 },
                animate: { opacity: 1, y: 0 },
                transition: { delay: 0.6 },
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 mb-3", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Trophy, { className: "w-4 h-4 text-accent" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display font-semibold text-foreground text-sm uppercase tracking-widest", children: "Score Breakdown" })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: breakdown.map((item, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    motion.div,
                    {
                      initial: { opacity: 0, x: -12 },
                      animate: { opacity: 1, x: 0 },
                      transition: { delay: 0.65 + idx * 0.07 },
                      className: "mission-card flex items-center justify-between py-3",
                      "data-ocid": "score-item",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-body text-sm text-foreground font-medium", children: item.label }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "hud-label mt-0.5", children: item.detail })
                        ] }),
                        /* @__PURE__ */ jsxRuntimeExports.jsxs(
                          "span",
                          {
                            className: `font-mono font-bold text-sm tabular-nums ${item.value === 0 ? "text-muted-foreground" : item.positive ? "text-accent" : "text-destructive"}`,
                            children: [
                              item.value >= 0 ? "+" : "",
                              item.value.toLocaleString()
                            ]
                          }
                        )
                      ]
                    },
                    item.id
                  )) })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              motion.div,
              {
                initial: { opacity: 0 },
                animate: { opacity: 1 },
                transition: { delay: 0.9 },
                className: "flex flex-wrap gap-2",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    Badge,
                    {
                      variant: "outline",
                      className: "font-mono text-xs gap-1.5 text-muted-foreground border-muted-foreground/30",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-3 h-3" }),
                        String(timeElapsedMins).padStart(2, "0"),
                        ":",
                        String(timeElapsedSecs).padStart(2, "0")
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    Badge,
                    {
                      variant: "outline",
                      className: "font-mono text-xs gap-1.5 text-secondary border-secondary/30",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { className: "w-3 h-3" }),
                        "DRIFT ",
                        lastResult.maxDriftAngle.toFixed(0),
                        "°"
                      ]
                    }
                  ),
                  lastResult.collisions === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    Badge,
                    {
                      variant: "outline",
                      className: "font-mono text-xs gap-1.5 text-emerald-400 border-emerald-400/30",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-3 h-3" }),
                        "CLEAN RUN"
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    Badge,
                    {
                      variant: "outline",
                      className: "font-mono text-xs gap-1.5 text-accent border-accent/30",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "w-3 h-3" }),
                        lastResult.stars,
                        " STAR",
                        lastResult.stars !== 1 ? "S" : ""
                      ]
                    }
                  )
                ]
              }
            )
          ] }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            motion.div,
            {
              initial: { opacity: 0, y: 20 },
              animate: { opacity: 1, y: 0 },
              transition: { delay: 1 },
              className: "flex-shrink-0 p-6 border-t border-border bg-card flex gap-3",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  Button,
                  {
                    variant: "outline",
                    className: "flex-1 font-mono text-xs tracking-widest border-border text-muted-foreground hover:border-accent/40 hover:text-foreground transition-smooth",
                    onClick: handleRetry,
                    "data-ocid": "btn-retry",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-4 h-4 mr-2" }),
                      "RETRY"
                    ]
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  Button,
                  {
                    className: "flex-1 font-mono text-xs tracking-widest bg-accent hover:bg-accent/90 text-accent-foreground font-bold shadow-hud-glow transition-smooth",
                    onClick: handleContinue,
                    "data-ocid": "btn-continue",
                    children: [
                      "CONTINUE",
                      /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "w-4 h-4 ml-2" })
                    ]
                  }
                )
              ]
            }
          )
        ] })
      ]
    }
  );
}
export {
  MissionResultsPage
};
