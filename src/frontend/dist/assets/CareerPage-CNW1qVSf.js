import { u as useNavigate, j as jsxRuntimeExports } from "./index-DQ6GNeSe.js";
import { Z as Zap, T as Trophy, m as motion, B as Badge } from "./proxy-CzOTSdsu.js";
import { c as createLucideIcon, u as useGameStore, S as Star, B as Button } from "./gameStore-BjJ1tPL_.js";
import { T as Target, C as Car } from "./target-C9Vuj7ie.js";
import { R as RotateCcw } from "./rotate-ccw-P4Wm1NzV.js";
import { C as CircleCheck, a as CircleX } from "./circle-x-D5EW_zuI.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "m12 19-7-7 7-7", key: "1l729n" }],
  ["path", { d: "M19 12H5", key: "x3x0zl" }]
];
const ArrowLeft = createLucideIcon("arrow-left", __iconNode);
const RANK_COLORS = {
  "Street Rookie": "text-muted-foreground",
  "City Racer": "text-accent",
  "Night Drifter": "text-secondary",
  "Urban Legend": "text-yellow-400"
};
const RANK_THRESHOLDS = [
  { stars: 0, rank: "Street Rookie" },
  { stars: 3, rank: "City Racer" },
  { stars: 7, rank: "Night Drifter" },
  { stars: 12, rank: "Urban Legend" }
];
function getRankProgress(stars) {
  const current = [...RANK_THRESHOLDS].reverse().find((r) => stars >= r.stars) ?? RANK_THRESHOLDS[0];
  const nextIdx = RANK_THRESHOLDS.findIndex((r) => r.rank === current.rank) + 1;
  const next = RANK_THRESHOLDS[nextIdx];
  if (!next) return { current, pct: 100, starsToNext: 0, next: null };
  const pct = (stars - current.stars) / (next.stars - current.stars) * 100;
  return { current, next, pct, starsToNext: next.stars - stars };
}
function CareerPage() {
  const navigate = useNavigate();
  const career = useGameStore((s) => s.career);
  const missions = useGameStore((s) => s.missions);
  const lastResult = useGameStore((s) => s.lastResult);
  const resetCareer = useGameStore((s) => s.resetCareer);
  const rankProgress = getRankProgress(career.totalStars);
  const rankColor = RANK_COLORS[career.rank] ?? "text-foreground";
  const completionPct = career.totalMissions > 0 ? Math.round(career.completedMissions / career.totalMissions * 100) : 0;
  const overallStats = [
    {
      id: "currency",
      label: "CURRENCY",
      value: `¢${career.currency.toLocaleString()}`,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Zap, { className: "w-4 h-4" }),
      color: "text-secondary"
    },
    {
      id: "missions",
      label: "MISSIONS",
      value: `${career.completedMissions}/${career.totalMissions}`,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Target, { className: "w-4 h-4" }),
      color: "text-accent"
    },
    {
      id: "score",
      label: "TOTAL SCORE",
      value: career.totalScore.toLocaleString(),
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Trophy, { className: "w-4 h-4" }),
      color: "text-accent"
    },
    {
      id: "stars",
      label: "STARS",
      value: `${career.totalStars}/15`,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Star, { className: "w-4 h-4" }),
      color: "text-yellow-400"
    }
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col h-full w-full overflow-hidden bg-background", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "bg-card border-b border-border px-6 py-4 flex-shrink-0 flex items-center justify-between shadow-hud-inner", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            variant: "ghost",
            size: "sm",
            onClick: () => navigate({ to: "/" }),
            "data-ocid": "btn-back",
            className: "text-muted-foreground hover:text-foreground font-mono text-xs tracking-wider",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "w-3.5 h-3.5 mr-1.5" }),
              " BACK"
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-px h-5 bg-border" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Trophy, { className: "w-4 h-4 text-accent" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display font-bold text-foreground text-base tracking-tight", children: "CAREER PROGRESS" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Button,
        {
          variant: "outline",
          size: "sm",
          onClick: resetCareer,
          "data-ocid": "btn-reset",
          className: "border-destructive/30 text-destructive hover:bg-destructive/10 font-mono text-xs tracking-wider",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(RotateCcw, { className: "w-3.5 h-3.5 mr-1.5" }),
            " RESET"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 overflow-auto p-6", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-4xl mx-auto space-y-8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        motion.div,
        {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          className: "grid grid-cols-2 md:grid-cols-4 gap-4",
          children: overallStats.map((stat) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "mission-card flex flex-col gap-2 shadow-hud-inner",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `flex items-center gap-1.5 ${stat.color}`, children: [
                  stat.icon,
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "hud-label", children: stat.label })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "p",
                  {
                    className: `font-mono font-bold text-2xl leading-none ${stat.color}`,
                    children: stat.value
                  }
                )
              ]
            },
            stat.id
          ))
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { delay: 0.1 },
          className: "mission-card shadow-hud-glow",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 mb-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 bg-accent/10 border border-accent/30 rounded-sm flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Car, { className: "w-5 h-5 text-accent" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "hud-label", children: "CURRENT RANK" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "p",
                  {
                    className: `font-display font-bold text-xl leading-none ${rankColor}`,
                    children: career.rank.toUpperCase()
                  }
                )
              ] }),
              rankProgress.next && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ml-auto text-right", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "hud-label", children: "NEXT RANK" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono font-bold text-muted-foreground text-sm", children: rankProgress.next.rank.toUpperCase() }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground mt-0.5", children: [
                  rankProgress.starsToNext,
                  " stars away"
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between items-center mb-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hud-label", children: "RANK PROGRESS" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono text-xs text-accent", children: [
                  Math.round(rankProgress.pct),
                  "%"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "gauge-bar h-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                motion.div,
                {
                  className: "gauge-fill",
                  initial: { width: "0%" },
                  animate: { width: `${rankProgress.pct}%` },
                  transition: { duration: 1, delay: 0.3 }
                }
              ) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-4 pt-4 border-t border-border flex gap-2 flex-wrap", children: RANK_THRESHOLDS.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              Badge,
              {
                variant: "outline",
                className: `font-mono text-xs ${career.totalStars >= r.stars ? `${RANK_COLORS[r.rank]} border-current/30` : "text-muted-foreground border-muted-foreground/20"}`,
                children: [
                  r.rank,
                  " (",
                  r.stars,
                  "★)"
                ]
              },
              r.rank
            )) })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { delay: 0.15 },
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-semibold text-foreground text-sm uppercase tracking-widest", children: "Mission History" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "hud-label", children: [
                completionPct,
                "% COMPLETE"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: missions.map((mission, idx) => {
              const result = (lastResult == null ? void 0 : lastResult.missionId) === mission.id ? lastResult : null;
              const isCompleted = (result == null ? void 0 : result.completed) ?? false;
              const stars = (result == null ? void 0 : result.stars) ?? 0;
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                motion.div,
                {
                  initial: { opacity: 0, x: 16 },
                  animate: { opacity: 1, x: 0 },
                  transition: { delay: 0.2 + idx * 0.05 },
                  className: "mission-card flex items-center gap-4",
                  "data-ocid": "mission-record",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-shrink-0 w-10 h-10 rounded-sm border border-border flex items-center justify-center", children: !mission.unlocked ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-lg", children: "🔒" }) : isCompleted ? /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-5 h-5 text-accent" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(CircleX, { className: "w-5 h-5 text-muted-foreground" }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display font-semibold text-foreground text-sm truncate", children: mission.title }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx(
                          Badge,
                          {
                            variant: "outline",
                            className: "text-xs capitalize text-muted-foreground border-muted-foreground/30",
                            children: mission.type
                          }
                        ),
                        !mission.unlocked && /* @__PURE__ */ jsxRuntimeExports.jsx(
                          Badge,
                          {
                            variant: "outline",
                            className: "text-xs text-muted-foreground border-muted-foreground/20",
                            children: "LOCKED"
                          }
                        )
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-0.5 truncate", children: mission.description }),
                      result && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-mono text-xs text-accent mt-1 font-bold", children: [
                        result.score.toLocaleString(),
                        " pts"
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-shrink-0 text-right space-y-1", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-0.5 justify-end", children: [1, 2, 3].map((n) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                        Star,
                        {
                          className: `w-3.5 h-3.5 ${n <= stars ? "text-yellow-400 fill-yellow-400" : "text-muted"}`
                        },
                        `${mission.id}-star-${n}`
                      )) }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground font-mono", children: [
                        "¢",
                        mission.reward.toLocaleString()
                      ] })
                    ] })
                  ]
                },
                mission.id
              );
            }) })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { delay: 0.25 },
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display font-semibold text-foreground text-sm uppercase tracking-widest mb-4", children: "Garage" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 md:grid-cols-3 gap-3", children: [
              { id: "sedan_01", name: "Sedan 01", emoji: "🚗" },
              { id: "coupe_02", name: "Coupe 02", emoji: "🏎️" },
              { id: "sports_03", name: "Sports 03", emoji: "🚀" }
            ].map((car) => {
              const unlocked = career.unlockedCars.includes(car.id);
              return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "div",
                {
                  className: `mission-card text-center transition-smooth ${unlocked ? "border-accent/30 shadow-hud-glow" : "opacity-40"}`,
                  "data-ocid": "car-card",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-4xl mb-2", children: car.emoji }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-mono font-bold text-sm text-foreground tracking-wider", children: car.name.toUpperCase() }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      Badge,
                      {
                        variant: "outline",
                        className: `mt-1 text-xs font-mono ${unlocked ? "text-accent border-accent/30" : "text-muted-foreground"}`,
                        children: unlocked ? "OWNED" : "LOCKED"
                      }
                    )
                  ]
                },
                car.id
              );
            }) })
          ]
        }
      )
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("footer", { className: "bg-card border-t border-border px-6 py-3 text-center flex-shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground font-mono", children: [
      "© ",
      (/* @__PURE__ */ new Date()).getFullYear(),
      ". Built with love using",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "a",
        {
          href: `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`,
          target: "_blank",
          rel: "noopener noreferrer",
          className: "text-accent hover:underline transition-smooth",
          children: "caffeine.ai"
        }
      )
    ] }) })
  ] });
}
export {
  CareerPage
};
