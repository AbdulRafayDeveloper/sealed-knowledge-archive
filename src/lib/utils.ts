import { appendFile } from "fs/promises";
import { existsSync, mkdirSync } from "fs";
import path from "path";

const LOG_DIR = path.join(process.cwd(), "logs");
const LOG_FILE = path.join(LOG_DIR, "game.log");

export function estimateTokens(text: string): number {
  // Rough heuristic: ~4 characters per token for English text.
  return Math.ceil(text.length / 4);
}

const INPUT_COST_PER_TOKEN = 5 / 1_000_000;
const OUTPUT_COST_PER_TOKEN = 15 / 1_000_000;

export function estimateCost(inputTokens: number, outputTokens: number): number {
  return inputTokens * INPUT_COST_PER_TOKEN + outputTokens * OUTPUT_COST_PER_TOKEN;
}

export async function logEvent(message: string): Promise<void> {
  const line = `[${new Date().toISOString()}] ${message}\n`;
  if (process.env.NODE_ENV === "test") {
    return;
  }
  try {
    if (!existsSync(LOG_DIR)) {
      mkdirSync(LOG_DIR, { recursive: true });
    }
    await appendFile(LOG_FILE, line, "utf8");
  } catch {
    // Logging must never crash the game loop.
  }
}

export function nowMs(): number {
  return Date.now();
}
