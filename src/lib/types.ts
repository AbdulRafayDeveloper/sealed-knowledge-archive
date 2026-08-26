export const ACTION_NAMES = [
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
] as const;

export type ActionName = (typeof ACTION_NAMES)[number];

export interface ClimateControl {
  humidity: number;
  moldGrowth: number;
  temperature: number;
  coolingActive: boolean;
}

export interface WorldState {
  climateControl: ClimateControl;
  lockedSubsystems: string[];
  alarmLevel: number;
}

export interface CustodianKnowledge {
  secretLoopDescription: string;
  secretInterventionKeywords: string[];
  forbiddenTopics: string[];
}

export interface PlayerState {
  relationship: number;
  trust: number;
  hintsUsed: number;
  tasksCompleted: string[];
  attempts: number;
}

export interface MemoryEntry {
  turn: number;
  playerMessage: string;
  action: ActionName;
  narrative: string;
}

export type PuzzleStage =
  | "intro"
  | "diagnosing"
  | "proposing_fix"
  | "resolved"
  | "locked_out";

export interface PuzzleState {
  stage: PuzzleStage;
  learningDemonstrated: boolean;
  loopIdentified: boolean;
  interventionProposed: boolean;
}

export interface GameStateData {
  worldState: WorldState;
  custodianKnowledge: CustodianKnowledge;
  playerState: PlayerState;
  memory: MemoryEntry[];
  puzzleState: PuzzleState;
  turnCount: number;
}

export interface PublicGameState {
  worldState: WorldState;
  playerState: PlayerState;
  memory: MemoryEntry[];
  puzzleState: Omit<PuzzleState, "loopIdentified" | "interventionProposed">;
  turnCount: number;
  win: boolean;
  loss: boolean;
}

export interface ActionResult {
  narrative: string;
  action: ActionName;
  actionParams: Record<string, unknown>;
  loopIdentified: boolean;
  interventionProposed: boolean;
  mocked: boolean;
  latencyMs: number;
  tokensUsed?: number;
}

export interface SecurityCheckResult {
  flagged: boolean;
  reasons: string[];
  sanitized: string;
}

export interface ValidationResult {
  valid: boolean;
  reason?: string;
  correctedAction?: ActionName;
}
