import type { backendInterface } from "../backend";

export const mockBackend: backendInterface = {
  getCareerStats: async () => ({
    totalScore: BigInt(15200),
    missionsFailed: BigInt(2),
    missionsCompleted: BigInt(8),
    coinsEarned: BigInt(3400),
  }),
  getMissionResults: async () => [
    {
      score: BigInt(2400),
      fuelUsed: BigInt(80),
      timestamp: BigInt(1712345678000),
      missionId: BigInt(1),
      timeTaken: BigInt(120),
      passed: true,
      collisions: BigInt(1),
    },
    {
      score: BigInt(1800),
      fuelUsed: BigInt(95),
      timestamp: BigInt(1712332000000),
      missionId: BigInt(2),
      timeTaken: BigInt(150),
      passed: false,
      collisions: BigInt(3),
    },
  ],
  resetCareer: async () => undefined,
  submitMissionResult: async (
    _missionId,
    _score,
    _timeTaken,
    _collisions,
    _fuelUsed,
    _passed,
    _coinsAwarded
  ) => undefined,
};
