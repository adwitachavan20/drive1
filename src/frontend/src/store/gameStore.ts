import type {
  CarPhysicsState,
  CareerStats,
  GamePhase,
  MissionConfig,
  MissionResult,
} from "@/types/game";
import { create } from "zustand";

const DEFAULT_MISSIONS: MissionConfig[] = [
  {
    id: "mission_01",
    title: "Night Sprint",
    description:
      "Race through the city circuit and reach the finish line first.",
    type: "race",
    objectives: ["Finish in 1st place", "Complete within 3 minutes"],
    targetScore: 5000,
    timeLimit: 180,
    track: "city_circuit",
    reward: 1500,
    unlocked: true,
    difficulty: "easy",
  },
  {
    id: "mission_02",
    title: "Drift King",
    description: "Chain consecutive drifts through the industrial district.",
    type: "drift",
    objectives: ["Score 3 drift combos", "Maintain drift for 5 seconds"],
    targetScore: 8000,
    timeLimit: 120,
    track: "industrial",
    reward: 2500,
    unlocked: true,
    difficulty: "medium",
  },
  {
    id: "mission_speed_run",
    title: "Speed Demon",
    description: "Blast to the northern checkpoint at maximum velocity.",
    type: "race",
    objectives: ["Reach checkpoint at 0,0,80", "Beat the clock"],
    targetScore: 6000,
    timeLimit: 90,
    track: "highway",
    reward: 2000,
    unlocked: true,
    difficulty: "medium",
  },
  {
    id: "mission_parking",
    title: "Precision Park",
    description: "Slide into the marked bay with expert precision.",
    type: "delivery",
    objectives: ["Park within 2.8m of spot", "Align heading", "Speed < 2 km/h"],
    targetScore: 4000,
    timeLimit: 60,
    track: "downtown",
    reward: 1800,
    unlocked: false,
    difficulty: "medium",
  },
  {
    id: "mission_evasion",
    title: "Urban Pursuit",
    description: "Evade police pursuit through winding city streets.",
    type: "pursuit",
    objectives: ["Escape pursuit", "Survive 60 seconds", "Max 2 collisions"],
    targetScore: 12000,
    timeLimit: 300,
    track: "downtown",
    reward: 4000,
    unlocked: false,
    difficulty: "hard",
  },
  {
    id: "mission_fuel",
    title: "Fuel Economy Run",
    description: "Reach the distant fuel depot before running dry.",
    type: "delivery",
    objectives: [
      "Reach depot at (-40,0,-60)",
      "Conserve fuel",
      "No heavy throttle",
    ],
    targetScore: 5000,
    timeLimit: 180,
    track: "highway",
    reward: 3000,
    unlocked: false,
    difficulty: "hard",
  },
  {
    id: "mission_07",
    title: "Blitz Attack",
    description: "Set a new lap record on the elevated ring road.",
    type: "time_attack",
    objectives: ["Beat 2:30 lap time", "No collisions"],
    targetScore: 15000,
    timeLimit: 150,
    track: "ring_road",
    reward: 5000,
    unlocked: false,
    difficulty: "extreme",
  },
];

const DEFAULT_CAR_STATE: CarPhysicsState = {
  position: [0, 0.5, 0],
  velocity: [0, 0, 0],
  rotation: [0, 0, 0, 1],
  speed: 0,
  rpm: 800,
  gear: 1,
  isDrifting: false,
  driftAngle: 0,
  steeringAngle: 0,
  throttle: 0,
  brake: 0,
  handbrake: false,
  wheelSlip: [0, 0, 0, 0],
};

const DEFAULT_CAREER: CareerStats = {
  totalMissions: 7,
  completedMissions: 0,
  totalScore: 0,
  totalStars: 0,
  unlockedCars: ["sedan_01"],
  currency: 3000,
  rank: "Street Rookie",
};

interface GameState {
  gamePhase: GamePhase;
  currentMission: MissionConfig | null;
  missions: MissionConfig[];
  score: number;
  fuel: number;
  speed: number;
  collisions: number;
  timer: number;
  timerRunning: boolean;
  lastResult: MissionResult | null;
  playerCar: CarPhysicsState;
  career: CareerStats;

  // Actions
  setPhase: (phase: GamePhase) => void;
  startMission: (mission: MissionConfig) => void;
  pauseGame: () => void;
  resumeGame: () => void;
  updateCarState: (state: Partial<CarPhysicsState>) => void;
  addCollision: () => void;
  updateScore: (delta: number) => void;
  updateFuel: (amount: number) => void;
  tickTimer: (delta: number) => void;
  completeMission: (result: MissionResult) => void;
  returnToMenu: () => void;
  resetCareer: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  gamePhase: "menu",
  currentMission: null,
  missions: DEFAULT_MISSIONS,
  score: 0,
  fuel: 100,
  speed: 0,
  collisions: 0,
  timer: 0,
  timerRunning: false,
  lastResult: null,
  playerCar: DEFAULT_CAR_STATE,
  career: DEFAULT_CAREER,

  setPhase: (phase) => set({ gamePhase: phase }),

  startMission: (mission) =>
    set({
      currentMission: mission,
      gamePhase: "playing",
      score: 0,
      fuel: 100,
      speed: 0,
      collisions: 0,
      timer: 0,
      timerRunning: true,
      playerCar: { ...DEFAULT_CAR_STATE },
    }),

  pauseGame: () =>
    set((s) =>
      s.gamePhase === "playing"
        ? { gamePhase: "paused", timerRunning: false }
        : s,
    ),

  resumeGame: () =>
    set((s) =>
      s.gamePhase === "paused"
        ? { gamePhase: "playing", timerRunning: true }
        : s,
    ),

  updateCarState: (partial) =>
    set((s) => ({
      playerCar: { ...s.playerCar, ...partial },
      speed: partial.speed ?? s.speed,
    })),

  addCollision: () =>
    set((s) => ({
      collisions: s.collisions + 1,
      score: Math.max(0, s.score - 200),
    })),

  updateScore: (delta) => set((s) => ({ score: Math.max(0, s.score + delta) })),

  updateFuel: (amount) =>
    set((s) => ({ fuel: Math.min(100, Math.max(0, s.fuel + amount)) })),

  tickTimer: (delta) =>
    set((s) => {
      if (!s.timerRunning) return s;
      const newTimer = s.timer + delta;
      const limit = s.currentMission?.timeLimit ?? Number.POSITIVE_INFINITY;
      if (newTimer >= limit) {
        return { timer: limit, timerRunning: false, gamePhase: "results" };
      }
      return { timer: newTimer };
    }),

  completeMission: (result) => {
    const { career, missions } = get();
    const updatedMissions = missions.map((m) => {
      if (m.id === result.missionId) return m;
      const idx = missions.findIndex((x) => x.id === result.missionId);
      const nextIdx = missions.findIndex((x) => x.id === m.id);
      if (nextIdx === idx + 1) return { ...m, unlocked: true };
      return m;
    });
    set({
      lastResult: result,
      gamePhase: "results",
      timerRunning: false,
      missions: updatedMissions,
      career: result.completed
        ? {
            ...career,
            completedMissions: career.completedMissions + 1,
            totalScore: career.totalScore + result.score,
            totalStars: career.totalStars + result.stars,
            currency: career.currency + (get().currentMission?.reward ?? 0),
          }
        : career,
    });
  },

  returnToMenu: () =>
    set({ gamePhase: "menu", currentMission: null, timerRunning: false }),

  resetCareer: () =>
    set({
      career: DEFAULT_CAREER,
      missions: DEFAULT_MISSIONS,
      gamePhase: "menu",
      lastResult: null,
    }),
}));
