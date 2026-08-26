import { NextResponse } from "next/server";
import { getGame } from "@/lib/gameState";
import { CustodianAgent } from "@/lib/llmAgent";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const message = (body as { message?: unknown })?.message;
  if (typeof message !== "string" || message.length === 0) {
    return NextResponse.json({ error: "`message` must be a non-empty string" }, { status: 400 });
  }

  try {
    const game = getGame();

    // game is over, don't let another turn mutate state (was possible to win after a loss)
    if (game.checkWin() || game.checkLoss()) {
      return NextResponse.json({
        result: {
          narrative: "The Archive has already sealed itself. This conversation is over.",
          action: "END_CONVERSATION",
          actionParams: {},
          loopIdentified: false,
          interventionProposed: false,
          mocked: true,
          latencyMs: 0,
        },
        state: game.getPublicState(),
      });
    }

    const agent = new CustodianAgent(game);
    const result = await agent.step(message);

    return NextResponse.json({
      result,
      state: game.getPublicState(),
    });
  } catch (error) {
    return NextResponse.json(
      { error: `Unexpected server error: ${(error as Error).message}` },
      { status: 500 }
    );
  }
}
