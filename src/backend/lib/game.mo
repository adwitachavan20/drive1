import List   "mo:core/List";
import Time   "mo:core/Time";
import Types  "../types/game";

module {
  public type MissionResult = Types.MissionResult;
  public type CareerStats   = Types.CareerStats;

  /// Append a mission result to the history list and update career stats in-place.
  public func submitResult(
    results : List.List<MissionResult>,
    stats   : CareerStats,
    missionId  : Nat,
    score      : Nat,
    timeTaken  : Nat,
    collisions : Nat,
    fuelUsed   : Nat,
    passed     : Bool,
    coinsAwarded : Nat,
  ) : CareerStats {
    let entry : MissionResult = {
      missionId;
      score;
      timeTaken;
      collisions;
      fuelUsed;
      passed;
      timestamp = Time.now();
    };
    results.add(entry);

    {
      totalScore        = stats.totalScore + score;
      missionsCompleted = if (passed) stats.missionsCompleted + 1 else stats.missionsCompleted;
      missionsFailed    = if (passed) stats.missionsFailed else stats.missionsFailed + 1;
      coinsEarned       = stats.coinsEarned + coinsAwarded;
    };
  };

  /// Return all stored mission results as an immutable array.
  public func getAllResults(results : List.List<MissionResult>) : [MissionResult] {
    results.toArray();
  };

  /// Return the current career stats.
  public func getStats(stats : CareerStats) : CareerStats {
    stats;
  };

  /// Initial (empty) career stats.
  public func emptyStats() : CareerStats {
    {
      totalScore        = 0;
      missionsCompleted = 0;
      missionsFailed    = 0;
      coinsEarned       = 0;
    };
  };
};
