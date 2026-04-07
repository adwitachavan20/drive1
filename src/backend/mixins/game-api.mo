import List    "mo:core/List";
import Types   "../types/game";
import GameLib "../lib/game";

mixin (
  results : List.List<Types.MissionResult>,
  statsRef : { var career : Types.CareerStats },
) {
  /// Submit the result of a completed mission.
  public func submitMissionResult(
    missionId    : Nat,
    score        : Nat,
    timeTaken    : Nat,
    collisions   : Nat,
    fuelUsed     : Nat,
    passed       : Bool,
    coinsAwarded : Nat,
  ) : async () {
    statsRef.career := GameLib.submitResult(
      results,
      statsRef.career,
      missionId,
      score,
      timeTaken,
      collisions,
      fuelUsed,
      passed,
      coinsAwarded,
    );
  };

  /// Return all mission results for the player.
  public query func getMissionResults() : async [Types.MissionResult] {
    GameLib.getAllResults(results);
  };

  /// Return the player's career stats summary.
  public query func getCareerStats() : async Types.CareerStats {
    GameLib.getStats(statsRef.career);
  };

  /// Reset all career progress (clear results and zero stats).
  public func resetCareer() : async () {
    results.clear();
    statsRef.career := GameLib.emptyStats();
  };
};
