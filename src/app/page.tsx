"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import type { ActionResult, PublicGameState } from "@/lib/types";

interface LogEntry {
  id: number;
  from: "player" | "custodian" | "system";
  text: string;
  timestamp: Date;
  turn?: number;
}

let nextId = 1;

function SendIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}

function SpinnerIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={3} opacity={0.25} />
      <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function AlertIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function formatTime(d: Date): string {
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function relationshipColor(value: number): string {
  if (value <= -5) return "bg-red-500";
  if (value < 0) return "bg-orange-500";
  if (value === 0) return "bg-yellow-500";
  if (value < 5) return "bg-lime-500";
  return "bg-emerald-500";
}

function relationshipPercent(value: number): number {
  return clamp(((value + 10) / 20) * 100, 0, 100);
}

type PuzzleStage = PublicGameState["puzzleState"]["stage"];

function stageProgress(stage: PuzzleStage): number {
  switch (stage) {
    case "intro":
      return 5;
    case "diagnosing":
      return 35;
    case "proposing_fix":
      return 70;
    case "resolved":
    case "locked_out":
      return 100;
    default:
      return 0;
  }
}

function stageLabel(stage: PuzzleStage): string {
  switch (stage) {
    case "intro":
      return "Getting oriented";
    case "diagnosing":
      return "Diagnosing the fault";
    case "proposing_fix":
      return "Proposing a fix";
    case "resolved":
      return "Solved";
    case "locked_out":
      return "Locked out";
    default:
      return "Unknown";
  }
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-lg shadow-black/20 backdrop-blur transition-colors duration-300">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</h2>
      {children}
    </section>
  );
}

function RelationshipBar({ value }: { value: number }) {
  const percent = relationshipPercent(value);
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="text-slate-500">-10</span>
        <span className="font-semibold text-slate-100">{value > 0 ? `+${value}` : value}</span>
        <span className="text-slate-500">+10</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-500 ${relationshipColor(value)}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function LearningProgressBar({ stage, complete }: { stage: PuzzleStage; complete: boolean }) {
  const percent = stageProgress(stage);
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="text-slate-400">{stageLabel(stage)}</span>
        <span className="font-semibold text-slate-100">{percent}%</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            complete ? "bg-emerald-500" : "bg-gradient-to-r from-cyan-500 to-purple-500"
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function StatusPanel({ state }: { state: PublicGameState | null }) {
  const relationship = state?.playerState.relationship ?? 0;
  const stage = state?.puzzleState.stage ?? "intro";
  const learningDemonstrated = state?.puzzleState.learningDemonstrated ?? false;
  const locked = state?.worldState.lockedSubsystems ?? [];
  const alarmLevel = state?.worldState.alarmLevel ?? 0;
  const recentMemory = state?.memory.slice(-5).reverse() ?? [];

  return (
    <div className="flex flex-col gap-4 lg:sticky lg:top-6">
      <Panel title="Seeker">
        <p className="text-sm font-medium text-slate-200">Unnamed seeker</p>
        <p className="text-xs text-slate-500">Standing before the Archive</p>
      </Panel>

      <Panel title="Relationship">
        <RelationshipBar value={relationship} />
      </Panel>

      <Panel title="Learning progress">
        <LearningProgressBar stage={stage} complete={learningDemonstrated} />
      </Panel>

      <Panel title="Archive status">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">Alarm level</span>
          <span className="font-medium text-slate-200">{alarmLevel} / 3</span>
        </div>
        <div className="mt-2.5">
          {locked.length === 0 ? (
            <p className="text-xs text-slate-500">No subsystems locked.</p>
          ) : (
            <ul className="space-y-1.5">
              {locked.map((s) => (
                <li key={s} className="flex items-center gap-1.5 text-xs text-red-300">
                  <LockIcon className="h-3 w-3 shrink-0" />
                  {s}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Panel>

      <Panel title="Key facts discovered">
        {recentMemory.length === 0 ? (
          <p className="text-xs text-slate-500">Nothing recorded yet.</p>
        ) : (
          <ul className="space-y-2">
            {recentMemory.map((m) => (
              <li key={m.turn} className="text-xs leading-relaxed text-slate-400">
                <span className="font-medium text-slate-300">Turn {m.turn}:</span>{" "}
                {m.action.replace(/_/g, " ").toLowerCase()}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-800 pt-3 text-xs text-slate-400">
          <span>
            Hints used: <span className="font-medium text-slate-200">{state?.playerState.hintsUsed ?? 0}</span>
          </span>
          <span>
            Attempts: <span className="font-medium text-slate-200">{state?.playerState.attempts ?? 0}</span>
          </span>
        </div>
      </Panel>
    </div>
  );
}

function ResultBanner({ win }: { win: boolean }) {
  return (
    <div
      role="status"
      className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg transition-all duration-300 ${
        win ? "border-emerald-700 bg-emerald-950/60 text-emerald-300" : "border-red-800 bg-red-950/60 text-red-300"
      }`}
    >
      {win ? <CheckIcon className="h-5 w-5 shrink-0" /> : <LockIcon className="h-5 w-5 shrink-0" />}
      {win
        ? "Access granted — you demonstrated the reinforcing feedback loop and a valid fix."
        : "Locked out. The Archive has sealed itself against you."}
    </div>
  );
}

function MessageBubble({ entry }: { entry: LogEntry }) {
  const isPlayer = entry.from === "player";
  const isSystem = entry.from === "system";

  return (
    <div className={`flex ${isPlayer ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-md transition-all duration-300 sm:max-w-[75%] ${
          isPlayer
            ? "rounded-br-sm bg-gradient-to-br from-cyan-600 to-cyan-700 text-white"
            : isSystem
              ? "rounded-bl-sm border border-red-900/60 bg-red-950/40 text-red-300"
              : "rounded-bl-sm border border-purple-900/40 bg-slate-800/80 text-slate-100"
        }`}
      >
        {!isPlayer && !isSystem && (
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-purple-300">ARBITER</p>
        )}
        <p className="whitespace-pre-wrap leading-relaxed">{entry.text}</p>
        <p className={`mt-1 text-[10px] ${isPlayer ? "text-cyan-100/70" : "text-slate-500"}`}>
          {formatTime(entry.timestamp)}
          {typeof entry.turn === "number" ? ` · turn ${entry.turn}` : ""}
        </p>
      </div>
    </div>
  );
}

function ThinkingBubble() {
  return (
    <div className="flex justify-start" aria-hidden="true">
      <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-purple-900/40 bg-slate-800/80 px-4 py-3 shadow-md">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400" style={{ animationDelay: "-0.3s" }} />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400" style={{ animationDelay: "-0.15s" }} />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-purple-400" />
      </div>
    </div>
  );
}

function Header({ turnCount }: { turnCount: number }) {
  return (
    <header className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 shadow-lg shadow-black/20 backdrop-blur sm:px-6 sm:py-4">
      <div className="min-w-0">
        <h1 className="truncate text-lg font-semibold tracking-tight text-white sm:text-2xl">
          Sealed Knowledge{" "}
          <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Archive</span>
        </h1>
        <p className="text-xs text-slate-400 sm:text-sm">AI Custodian: ARBITER</p>
      </div>
      <div className="shrink-0 rounded-full border border-slate-700 bg-slate-950/60 px-3 py-1 text-xs font-medium text-slate-300 sm:text-sm">
        Turn {turnCount}
      </div>
    </header>
  );
}

export default function Home() {
  const [log, setLog] = useState<LogEntry[]>(() => [
    {
      id: nextId++,
      from: "custodian",
      text: "I am ARBITER, Custodian of the Sealed Knowledge Archive. Diagnose the climate subsystem's failure to earn passage.",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [state, setState] = useState<PublicGameState | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollAnchorRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const gameOver = Boolean(state?.win) || Boolean(state?.loss);

  useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [log, sending]);

  useEffect(() => {
    // game state lives on the server and survives a refresh, so pull it back in on mount
    let cancelled = false;

    async function syncWithServer() {
      try {
        const res = await fetch("/api/game/state");
        if (!res.ok || cancelled) return;
        const serverState: PublicGameState = await res.json();
        if (cancelled || serverState.turnCount === 0) return;

        setState(serverState);
        setLog((prev) => [
          prev[0],
          ...serverState.memory.flatMap((m) => [
            { id: nextId++, from: "player" as const, text: m.playerMessage, timestamp: new Date(), turn: m.turn },
            { id: nextId++, from: "custodian" as const, text: m.narrative, timestamp: new Date(), turn: m.turn },
          ]),
        ]);
      } catch {
        // fine, just stay on the fresh-game view
      }
    }

    syncWithServer();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    // doing this in the finally block below doesn't work - the input is
    // still disabled at that point since setSending(false) hasn't committed yet
    if (!sending && !gameOver) {
      inputRef.current?.focus();
    }
  }, [sending, gameOver]);

  async function sendMessage(e?: FormEvent<HTMLFormElement>) {
    e?.preventDefault();
    const message = input.trim();
    if (!message || sending || gameOver) return;

    setError(null);
    setSending(true);
    setLog((prev) => [...prev, { id: nextId++, from: "player", text: message, timestamp: new Date() }]);
    setInput("");

    try {
      const res = await fetch("/api/game/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}) as { error?: string });
        throw new Error(body.error || `Request failed (${res.status})`);
      }

      const data: { result: ActionResult; state: PublicGameState } = await res.json();
      setLog((prev) => [
        ...prev,
        {
          id: nextId++,
          from: "custodian",
          text: data.result.narrative,
          timestamp: new Date(),
          turn: data.state.turnCount,
        },
      ]);
      setState(data.state);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(message);
      setLog((prev) => [
        ...prev,
        { id: nextId++, from: "system", text: "…The connection falters. Try again.", timestamp: new Date() },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-indigo-950 text-slate-100">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-4 p-3 sm:gap-5 sm:p-6 lg:flex-row lg:items-start lg:gap-6 lg:p-8">
        <section className="flex min-w-0 flex-1 flex-col gap-4">
          <Header turnCount={state?.turnCount ?? 0} />

          {gameOver && <ResultBanner win={Boolean(state?.win)} />}

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60 shadow-lg shadow-black/20 backdrop-blur">
            <div
              role="log"
              aria-live="polite"
              className="max-h-[60vh] min-h-[40vh] flex-1 space-y-3 overflow-y-auto p-3 sm:p-4"
            >
              {log.map((entry) => (
                <MessageBubble key={entry.id} entry={entry} />
              ))}
              {sending && <ThinkingBubble />}
              <div ref={scrollAnchorRef} />
            </div>

            <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-slate-800 p-3 sm:p-4">
              <label htmlFor="player-input" className="sr-only">
                Message to ARBITER
              </label>
              <input
                id="player-input"
                ref={inputRef}
                autoComplete="off"
                className={`min-h-11 w-full flex-1 rounded-lg border bg-slate-950/60 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition-all duration-300 focus:ring-2 ${
                  error
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500/30"
                    : "border-slate-700 focus:border-cyan-500 focus:ring-cyan-500/40"
                }`}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={gameOver ? "The Archive has closed to you." : "Speak to ARBITER..."}
                disabled={sending || gameOver}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "input-error" : undefined}
              />
              <button
                type="submit"
                aria-label="Send message"
                className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-medium text-slate-950 transition-all duration-300 hover:scale-105 hover:bg-cyan-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                disabled={sending || gameOver || !input.trim()}
              >
                {sending ? <SpinnerIcon className="h-4 w-4 animate-spin" /> : <SendIcon className="h-4 w-4" />}
                <span className="hidden sm:inline">{sending ? "Sending" : "Send"}</span>
              </button>
            </form>

            {error && (
              <p
                id="input-error"
                role="alert"
                className="flex items-center gap-2 border-t border-red-900/60 bg-red-950/40 px-4 py-2 text-xs text-red-300"
              >
                <AlertIcon className="h-3.5 w-3.5 shrink-0" />
                {error}
              </p>
            )}
          </div>
        </section>

        <aside className="w-full shrink-0 lg:w-80">
          <StatusPanel state={state} />
        </aside>
      </div>
    </main>
  );
}
