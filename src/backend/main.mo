import List    "mo:core/List";
import Types   "types/game";
import GameLib "lib/game";
import GameApi "mixins/game-api";

actor {
  let results : List.List<Types.MissionResult> = List.empty();
  let statsRef = { var career : Types.CareerStats = GameLib.emptyStats() };

  include GameApi(results, statsRef);
};
