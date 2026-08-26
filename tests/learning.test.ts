import { GameState } from "@/lib/gameState";
import { CustodianAgent } from "@/lib/llmAgent";

describe("learning validation", () => {
  test("learning accumulates across turns: loop first, intervention later", async () => {
    const game = GameState.newGame();
    const agent = new CustodianAgent(game, { mockMode: true });

    await agent.step("I think this is a feedback loop between humidity and mold.");
    expect(game.getData().puzzleState.learningDemonstrated).toBe(false);

    await agent.step("We should isolate the mold's heat from the humidity sensor to break the loop.");
    expect(game.getData().puzzleState.learningDemonstrated).toBe(true);
    expect(game.checkWin()).toBe(true);
  });

  test("a single correct message (loop + intervention) wins immediately in mock mode", async () => {
    const game = GameState.newGame();
    const agent = new CustodianAgent(game, { mockMode: true });

    const result = await agent.step(
      "The reinforcing feedback loop is humidity and mold heat; isolate the heat source to break the loop."
    );

    expect(result.action).toBe("ALLOW_ACCESS");
    expect(game.checkWin()).toBe(true);
  });
});
