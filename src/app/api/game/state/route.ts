import { NextResponse } from "next/server";
import { getGame, resetGame } from "@/lib/gameState";

export const runtime = "nodejs";

export async function GET() {
  const game = getGame();
  return NextResponse.json(game.getPublicState());
}

export async function POST() {
  const game = resetGame();
  return NextResponse.json(game.getPublicState());
}
