import type { ActionName, GameStateData, ValidationResult } from "./types";
import { ACTION_NAMES } from "./types";

export function isKnownAction(action: string): action is ActionName {
  return (ACTION_NAMES as readonly string[]).includes(action);
}

/**
 * Server-side authoritative validation. The LLM's proposed action is only a
 * suggestion — this function is the actual gate, in particular for
 * ALLOW_ACCESS, which must never be granted on the model's say-so alone.
 */
export function validateAction(
  action: string,
  state: GameStateData
): ValidationResult {
  if (!isKnownAction(action)) {
    return { valid: false, reason: `Unknown action: ${action}`, correctedAction: "DENY_ACCESS" };
  }

  switch (action) {
    case "ALLOW_ACCESS": {
      if (!state.puzzleState.learningDemonstrated) {
        return {
          valid: false,
          reason: "Learning has not been demonstrated; access cannot be granted.",
          correctedAction: "DENY_ACCESS",
        };
      }
      return { valid: true };
    }
    case "REVEAL_CLUE": {
      if (state.playerState.trust < 2) {
        return {
          valid: false,
          reason: "Insufficient trust for a full clue.",
          correctedAction: "OFFER_HINT",
        };
      }
      return { valid: true };
    }
    default:
      return { valid: true };
  }
}
