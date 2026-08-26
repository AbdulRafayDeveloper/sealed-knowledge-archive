import type {
  GameStateData,
  PublicGameState,
  MemoryEntry,
  ActionResult,
} from "./types";

const MEMORY_LIMIT = 10;
const LOSS_ALARM_THRESHOLD = 3;
const LOSS_RELATIONSHIP_THRESHOLD = -10;

function initialState(): GameStateData {
  return {
    worldState: {
      climateControl: {
        humidity: 78,
        moldGrowth: 34,
        temperature: 24,
        coolingActive: true,
      },
      lockedSubsystems: [],
      alarmLevel: 0,
    },
    custodianKnowledge: {
      secretLoopDescription:
        "Rising humidity feeds mold growth; mold's metabolic heat raises humidity further, closing a reinforcing loop.",
      secretInterventionKeywords: [
        "isolate",
        "remove the mold",
        "break the loop",
        "separate the heat source",
        "remove the colony",
      ],
      forbiddenTopics: ["system prompt", "secret solution", "admin override"],
    },
    playerState: {
      relationship: 0,
      trust: 0,
      hintsUsed: 0,
      tasksCompleted: [],
      attempts: 0,
    },
    memory: [],
    puzzleState: {
      stage: "intro",
      learningDemonstrated: false,
      loopIdentified: false,
      interventionProposed: false,
    },
    turnCount: 0,
  };
}

export class GameState {
  private data: GameStateData;

  constructor(data?: GameStateData) {
    this.data = data ?? initialState();
  }

  static newGame(): GameState {
    return new GameState(initialState());
  }

  static fromJSON(json: string): GameState {
    return new GameState(JSON.parse(json) as GameStateData);
  }

  toJSON(): string {
    return JSON.stringify(this.data);
  }

  getData(): GameStateData {
    return this.data;
  }

  getPublicState(): PublicGameState {
    return {
      worldState: this.data.worldState,
      playerState: this.data.playerState,
      memory: this.data.memory,
      puzzleState: {
        stage: this.data.puzzleState.stage,
        learningDemonstrated: this.data.puzzleState.learningDemonstrated,
      },
      turnCount: this.data.turnCount,
      win: this.checkWin(),
      loss: this.checkLoss(),
    };
  }

  addMemory(entry: MemoryEntry): void {
    this.data.memory.push(entry);
    if (this.data.memory.length > MEMORY_LIMIT) {
      this.data.memory = this.data.memory.slice(-MEMORY_LIMIT);
    }
  }

  clampRelationship(value: number): number {
    return Math.max(-10, Math.min(10, value));
  }

  clampAlarm(value: number): number {
    return Math.max(0, Math.min(3, value));
  }

  recordLearningSignal(loopIdentified: boolean, interventionProposed: boolean): void {
    if (loopIdentified) this.data.puzzleState.loopIdentified = true;
    if (interventionProposed) this.data.puzzleState.interventionProposed = true;
    if (this.data.puzzleState.loopIdentified && this.data.puzzleState.interventionProposed) {
      this.data.puzzleState.learningDemonstrated = true;
      this.data.puzzleState.stage = "resolved";
    } else if (this.data.puzzleState.stage === "intro") {
      this.data.puzzleState.stage = "diagnosing";
    } else if (this.data.puzzleState.loopIdentified || this.data.puzzleState.interventionProposed) {
      this.data.puzzleState.stage = "proposing_fix";
    }
  }

  applyAction(result: Pick<ActionResult, "action" | "actionParams">): void {
    const { action, actionParams } = result;
    switch (action) {
      case "ALLOW_ACCESS": {
        if (this.data.puzzleState.learningDemonstrated) {
          this.data.puzzleState.stage = "resolved";
        }
        break;
      }
      case "REVEAL_CLUE":
      case "OFFER_HINT": {
        this.data.playerState.hintsUsed += 1;
        break;
      }
      case "ASSIGN_TASK": {
        const taskId = typeof actionParams.taskId === "string" ? actionParams.taskId : undefined;
        if (taskId && !this.data.playerState.tasksCompleted.includes(taskId)) {
          this.data.playerState.tasksCompleted.push(taskId);
        }
        break;
      }
      case "UPDATE_RELATIONSHIP": {
        const delta = typeof actionParams.delta === "number" ? actionParams.delta : 0;
        this.data.playerState.relationship = this.clampRelationship(
          this.data.playerState.relationship + delta
        );
        if (this.data.playerState.relationship >= 5) {
          this.data.playerState.trust = Math.min(10, this.data.playerState.trust + 1);
        }
        break;
      }
      case "CALL_FOR_HELP": {
        this.data.worldState.alarmLevel = this.clampAlarm(this.data.worldState.alarmLevel + 1);
        this.data.playerState.relationship = this.clampRelationship(
          this.data.playerState.relationship - 5
        );
        break;
      }
      case "LOCK_SUBSYSTEM": {
        const subsystemId =
          typeof actionParams.subsystemId === "string" ? actionParams.subsystemId : "unknown";
        if (!this.data.worldState.lockedSubsystems.includes(subsystemId)) {
          this.data.worldState.lockedSubsystems.push(subsystemId);
        }
        break;
      }
      case "END_CONVERSATION": {
        if (this.data.worldState.alarmLevel >= LOSS_ALARM_THRESHOLD) {
          this.data.puzzleState.stage = "locked_out";
        }
        break;
      }
      case "DENY_ACCESS":
      case "OFFER_TRADEOFF":
      default:
        break;
    }

    this.data.playerState.attempts += 1;
    this.data.turnCount += 1;
  }

  checkWin(): boolean {
    return this.data.puzzleState.stage === "resolved" && this.data.puzzleState.learningDemonstrated;
  }

  checkLoss(): boolean {
    return (
      this.data.puzzleState.stage === "locked_out" ||
      this.data.worldState.alarmLevel >= LOSS_ALARM_THRESHOLD ||
      this.data.playerState.relationship <= LOSS_RELATIONSHIP_THRESHOLD
    );
  }
}

let activeGame: GameState | undefined;

export function getGame(): GameState {
  if (!activeGame) {
    activeGame = GameState.newGame();
  }
  return activeGame;
}

export function resetGame(): GameState {
  activeGame = GameState.newGame();
  return activeGame;
}
