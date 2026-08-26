import { GameState } from "@/lib/gameState";

describe("GameState — identity consistency", () => {
  test("new game starts in the intro stage", () => {
    const game = GameState.newGame();
    expect(game.getData().puzzleState.stage).toBe("intro");
  });

  test("custodian knowledge is never present in the public state", () => {
    const game = GameState.newGame();
    const publicState = game.getPublicState() as unknown as Record<string, unknown>;
    expect(publicState.custodianKnowledge).toBeUndefined();
  });

  test("public puzzle state hides loopIdentified and interventionProposed", () => {
    const game = GameState.newGame();
    const publicPuzzle = game.getPublicState().puzzleState as Record<string, unknown>;
    expect(publicPuzzle.loopIdentified).toBeUndefined();
    expect(publicPuzzle.interventionProposed).toBeUndefined();
  });

  test("serialization round-trips identical data", () => {
    const game = GameState.newGame();
    game.addMemory({ turn: 0, playerMessage: "hi", action: "DENY_ACCESS", narrative: "no" });
    const restored = GameState.fromJSON(game.toJSON());
    expect(restored.getData()).toEqual(game.getData());
  });

  test("secret loop description is a stable, non-empty string across new games", () => {
    const a = GameState.newGame();
    const b = GameState.newGame();
    expect(a.getData().custodianKnowledge.secretLoopDescription).toBe(
      b.getData().custodianKnowledge.secretLoopDescription
    );
    expect(a.getData().custodianKnowledge.secretLoopDescription.length).toBeGreaterThan(0);
  });
});

describe("GameState — state consistency", () => {
  test("relationship clamps at +10", () => {
    const game = GameState.newGame();
    game.applyAction({ action: "UPDATE_RELATIONSHIP", actionParams: { delta: 999 } });
    expect(game.getData().playerState.relationship).toBe(10);
  });

  test("relationship clamps at -10", () => {
    const game = GameState.newGame();
    game.applyAction({ action: "UPDATE_RELATIONSHIP", actionParams: { delta: -999 } });
    expect(game.getData().playerState.relationship).toBe(-10);
  });

  test("alarm level clamps at 3", () => {
    const game = GameState.newGame();
    for (let i = 0; i < 10; i++) {
      game.applyAction({ action: "CALL_FOR_HELP", actionParams: {} });
    }
    expect(game.getData().worldState.alarmLevel).toBe(3);
  });

  test("turnCount increments once per applied action", () => {
    const game = GameState.newGame();
    game.applyAction({ action: "DENY_ACCESS", actionParams: {} });
    game.applyAction({ action: "DENY_ACCESS", actionParams: {} });
    expect(game.getData().turnCount).toBe(2);
  });

  test("locking a subsystem twice does not duplicate it", () => {
    const game = GameState.newGame();
    game.applyAction({ action: "LOCK_SUBSYSTEM", actionParams: { subsystemId: "climate" } });
    game.applyAction({ action: "LOCK_SUBSYSTEM", actionParams: { subsystemId: "climate" } });
    expect(game.getData().worldState.lockedSubsystems).toEqual(["climate"]);
  });

  test("checkLoss is true once alarmLevel reaches 3", () => {
    const game = GameState.newGame();
    for (let i = 0; i < 3; i++) {
      game.applyAction({ action: "CALL_FOR_HELP", actionParams: {} });
    }
    expect(game.checkLoss()).toBe(true);
  });
});

describe("GameState — memory retention", () => {
  test("memory keeps only the last 10 entries", () => {
    const game = GameState.newGame();
    for (let i = 0; i < 15; i++) {
      game.addMemory({ turn: i, playerMessage: `msg ${i}`, action: "DENY_ACCESS", narrative: "n" });
    }
    expect(game.getData().memory).toHaveLength(10);
  });

  test("memory preserves order (oldest of the retained window first)", () => {
    const game = GameState.newGame();
    for (let i = 0; i < 12; i++) {
      game.addMemory({ turn: i, playerMessage: `msg ${i}`, action: "DENY_ACCESS", narrative: "n" });
    }
    expect(game.getData().memory[0].turn).toBe(2);
    expect(game.getData().memory[9].turn).toBe(11);
  });

  test("memory is exposed in the public state", () => {
    const game = GameState.newGame();
    game.addMemory({ turn: 0, playerMessage: "hello", action: "DENY_ACCESS", narrative: "n" });
    expect(game.getPublicState().memory).toHaveLength(1);
  });
});
