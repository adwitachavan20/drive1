import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CareerStats {
    totalScore: bigint;
    missionsFailed: bigint;
    missionsCompleted: bigint;
    coinsEarned: bigint;
}
export interface MissionResult {
    score: bigint;
    fuelUsed: bigint;
    timestamp: bigint;
    missionId: bigint;
    timeTaken: bigint;
    passed: boolean;
    collisions: bigint;
}
export interface backendInterface {
    getCareerStats(): Promise<CareerStats>;
    getMissionResults(): Promise<Array<MissionResult>>;
    resetCareer(): Promise<void>;
    submitMissionResult(missionId: bigint, score: bigint, timeTaken: bigint, collisions: bigint, fuelUsed: bigint, passed: boolean, coinsAwarded: bigint): Promise<void>;
}
