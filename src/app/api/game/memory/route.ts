import { NextResponse } from "next/server";
import { getGame } from "@/lib/gameState";

export const runtime = "nodejs";

export async function GET() {
  const game = getGame();
  return NextResponse.json({ memory: game.getData().memory });
}
