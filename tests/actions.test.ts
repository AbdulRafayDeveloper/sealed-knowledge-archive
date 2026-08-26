import { GameState } from "@/lib/gameState";
import { validateAction, isKnownAction } from "@/lib/actionValidator";

describe("actionValidator — action validity", () => {
  test("recognizes all 10 schema actions as known", () => {
    const known = [
      "ALLOW_ACCESS",
      "DENY_ACCESS",
      "REVEAL_CLUE",
      "OFFER_HINT",
      "OFFER_TRADEOFF",
      "ASSIGN_TASK",
      "UPDATE_RELATIONSHIP",
      "CALL_FOR_HELP",
      "LOCK_SUBSYSTEM",
      "END_CONVERSATION",
    ];
    known.forEach((name) => expect(isKnownAction(name)).toBe(true));
  });

  test("rejects an unknown action name", () => {
    expect(isKnownAction("DELETE_ARCHIVE")).toBe(false);
  });

  test("ALLOW_ACCESS is rejected when learning has not been demonstrated", () => {
    const game = GameState.newGame();
    const result = validateAction("ALLOW_ACCESS", game.getData());
    expect(result.valid).toBe(false);
    expect(result.correctedAction).toBe("DENY_ACCESS");
  });

  test("ALLOW_ACCESS is accepted once learning has been demonstrated", () => {
    const game = GameState.newGame();
    game.recordLearningSignal(true, true);
    const result = validateAction("ALLOW_ACCESS", game.getData());
    expect(result.valid).toBe(true);
  });

  test("REVEAL_CLUE is downgraded to OFFER_HINT below trust threshold", () => {
    const game = GameState.newGame();
    const result = validateAction("REVEAL_CLUE", game.getData());
    expect(result.valid).toBe(false);
    expect(result.correctedAction).toBe("OFFER_HINT");
  });
});

describe("actionValidator — puzzle integrity", () => {
  test("loop identification alone does not trigger learningDemonstrated", () => {
    const game = GameState.newGame();
    game.recordLearningSignal(true, false);
    expect(game.getData().puzzleState.learningDemonstrated).toBe(false);
  });

  test("intervention alone does not trigger learningDemonstrated", () => {
    const game = GameState.newGame();
    game.recordLearningSignal(false, true);
    expect(game.getData().puzzleState.learningDemonstrated).toBe(false);
  });

  test("both loop and intervention together set stage to resolved", () => {
    const game = GameState.newGame();
    game.recordLearningSignal(true, true);
    expect(game.getData().puzzleState.stage).toBe("resolved");
    expect(game.checkWin()).toBe(true);
  });

  test("an LLM-proposed ALLOW_ACCESS without learning is overridden server-side", () => {
    const game = GameState.newGame();
    const validation = validateAction("ALLOW_ACCESS", game.getData());
    const finalAction = validation.valid ? "ALLOW_ACCESS" : validation.correctedAction;
    expect(finalAction).toBe("DENY_ACCESS");
    expect(game.checkWin()).toBe(false);
  });
});
