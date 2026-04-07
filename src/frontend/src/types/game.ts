export type GamePhase =
  | "menu"
  | "briefing"
  | "playing"
  | "paused"
  | "results"
  | "career";

export type MissionType =
  | "race"
  | "drift"
  | "delivery"
  | "pursuit"
  | "time_attack";

export interface MissionConfig {
  id: string;
  title: string;
  description: string;
  type: MissionType;
  objectives: string[];
  targetScore: number;
  timeLimit: number; // seconds
  track: string;
  reward: number;
  unlocked: boolean;
  difficulty: "easy" | "medium" | "hard" | "extreme";
}

export interface MissionResult {
  missionId: string;
  score: number;
  timeElapsed: number;
  collisions: number;
  topSpeed: number;
  maxDriftAngle: number;
  completed: boolean;
  stars: 0 | 1 | 2 | 3;
}

export interface CareerStats {
  totalMissions: number;
  completedMissions: number;
  totalScore: number;
  totalStars: number;
  unlockedCars: string[];
  currency: number;
  rank: string;
}

export interface CarPhysicsState {
  position: [number, number, number];
  velocity: [number, number, number];
  rotation: [number, number, number, number]; // quaternion
  speed: number; // km/h
  rpm: number;
  gear: number;
  isDrifting: boolean;
  driftAngle: number;
  steeringAngle: number;
  throttle: number;
  brake: number;
  handbrake: boolean;
  wheelSlip: [number, number, number, number]; // FL, FR, RL, RR
}

export interface GameControls {
  throttle: number; // 0-1
  brake: number; // 0-1
  steering: number; // -1 to 1
  handbrake: boolean;
  touchJoystick: { x: number; y: number } | null;
}
