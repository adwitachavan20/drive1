module {
  /// A single mission result submitted by the player
  public type MissionResult = {
    missionId  : Nat;
    score      : Nat;
    timeTaken  : Nat;   // seconds
    collisions : Nat;
    fuelUsed   : Nat;
    passed     : Bool;
    timestamp  : Int;
  };

  /// Aggregate career stats
  public type CareerStats = {
    totalScore        : Nat;
    missionsCompleted : Nat;
    missionsFailed    : Nat;
    coinsEarned       : Nat;
  };
};
