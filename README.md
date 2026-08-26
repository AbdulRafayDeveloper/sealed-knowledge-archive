# Sealed Knowledge Archive

A text-based RPG/puzzle vertical slice where an OpenAI `gpt-4o`-driven custodian, ARBITER, guards a sealed archive. The player has to actually diagnose a reinforcing feedback loop in a failing climate system — and propose a fix that breaks it, not just treats a symptom — before ARBITER will grant access. Built with Next.js (App Router, TypeScript) and Tailwind CSS.

## Overview

The game runs as a single conversation with ARBITER. The player sends free-text messages; each one is checked for prompt-injection attempts, then either classified against a bank of canned responses (mock mode) or sent to `gpt-4o` along with the current game state as a system prompt. Whatever action the model (or the mock bank) proposes — grant access, deny it, hand out a hint, adjust the relationship score, and so on — is re-validated server-side before it's applied, so the model's own judgment is never the final word on whether the player has won.

This is a take-home project (see `ai_docs/`), not a deployed product — there's no database, no accounts, and game state lives in a single in-memory object on the server for the life of the process.

The core workflow: player sends a message → `src/lib/security.ts` screens it → `src/lib/llmAgent.ts` gets a proposed action (real or mocked) → `src/lib/actionValidator.ts` checks whether that action is actually allowed given the current state → `src/lib/gameState.ts` applies it and appends to episodic memory → the updated public state and narrative go back to the browser.

## Features

### Gameplay
- Single persistent custodian character (ARBITER) with a fixed identity and a private "secret" (a climate-control feedback loop) it never states outright
- Ten-action schema (`ALLOW_ACCESS`, `DENY_ACCESS`, `REVEAL_CLUE`, `OFFER_HINT`, `OFFER_TRADEOFF`, `ASSIGN_TASK`, `UPDATE_RELATIONSHIP`, `CALL_FOR_HELP`, `LOCK_SUBSYSTEM`, `END_CONVERSATION`) that both the mock responses and the live model are constrained to
- Multiple ways to make progress: direct diagnosis, trading task completion for a clue, or building relationship/trust to unlock a fuller hint
- Win condition requires both identifying the feedback loop *and* proposing an intervention that breaks it — either signal alone is not enough
- Loss conditions: alarm level maxing out (from repeated flagged input) or relationship dropping to -10
- Episodic memory capped at the last 10 turns, fed back into the model's context each turn

### AI integration
- `gpt-4o` via the official `openai` SDK, called only from `src/lib/llmAgent.ts`
- A deterministic mock-response path (`config/mock_responses.json`, keyword-classified in `llmAgent.ts`) used whenever `MOCK_MODE=true`, and automatically as a fallback if the real API call throws or returns unparseable JSON
- Server-side action validation independent of the model's own output — `ALLOW_ACCESS` is only accepted if the game state already shows the win condition met, regardless of what the model proposes

### Security
- Pattern-based prompt-injection detection (`src/lib/security.ts`) that runs before any LLM call, covering instruction-override phrasing, system-prompt probing, roleplay overrides, and jailbreak/developer-mode phrasing
- Flagged input never reaches the model and costs no tokens — it's answered directly with a scripted refusal
- A direct request for the secret solution is denied and costs the player relationship points
- `OPENAI_API_KEY` is only ever read server-side; nothing in the client bundle references it

## Tech Stack

| Category | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript 5 (strict mode) |
| Frontend | React 19, Tailwind CSS 4 |
| AI Services | OpenAI SDK (`openai`), model `gpt-4o` |
| Testing | Jest 30 via `next/jest`, `jest-environment-node` |
| Linting | ESLint 9, `eslint-config-next` |
| State | A single server-side `GameState` singleton (module-scoped, in-memory — no database) |
| Deployment | Standard Next.js server (`next build` / `next start`); no Docker or CI config in this repo |

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Client component — the game UI
│   ├── layout.tsx             # Root layout, fonts, metadata
│   ├── globals.css            # Tailwind import + theme tokens
│   └── api/game/
│       ├── action/route.ts    # POST — runs a player turn through CustodianAgent
│       ├── state/route.ts     # GET current public state / POST to reset the game
│       └── memory/route.ts    # GET the episodic memory list
└── lib/
    ├── types.ts                # Shared TypeScript types and the 10-action enum
    ├── gameState.ts             # GameState class — the server-side source of truth
    ├── llmAgent.ts               # CustodianAgent — OpenAI call, mock mode, fallback
    ├── actionValidator.ts        # Authoritative server-side action gate
    ├── security.ts                # Input sanitization + injection detection
    └── utils.ts                   # Logging, token/cost estimation helpers

config/
└── mock_responses.json        # Canned responses used in mock mode and as API fallback

tests/                          # Jest suite — 48 tests across 5 files
docs/                            # Architecture, design memo, performance summary, demo script
evaluations/                     # Test scenario outline and results
ai_docs/                         # The original requirements/tasks/rules briefs this was built from
```

## Architecture

**Frontend.** `src/app/page.tsx` is a single client component: a message transcript, a text input, and a status sidebar (relationship, puzzle-stage progress, locked subsystems, recent memory). It only ever talks to `/api/game/action` and `/api/game/state` — it holds no game logic itself and never imports anything from `src/lib` at runtime (only TypeScript types, which are erased at compile time).

**API routes.** Three route handlers under `src/app/api/game/`, each `runtime = "nodejs"`. `action/route.ts` is the only one with real logic: it validates the request body, constructs a `CustodianAgent` around the current `GameState`, calls `step()`, and returns both the turn's result and the updated public state — wrapped in a try/catch that turns any unexpected error into a 500 instead of crashing.

**Data flow.** Player message → `CustodianAgent.step()` → `security.validatePlayerMessage()` (injection check) → either the mock-response bank or a real `chat.completions.create` call to `gpt-4o` → `actionValidator.validateAction()` (the model's proposed action is only a suggestion here) → `GameState.applyAction()` mutates the authoritative server-side state → `GameState.addMemory()` appends to the capped episodic memory → the route returns `{ result, state }` to the browser.

**AI workflow.** `buildSystemPrompt()` in `llmAgent.ts` assembles the current world/player state and the last 10 memory entries into the system message sent alongside the player's message. The model is instructed to reply with a single JSON object containing a narrative string, one of the 10 fixed action names, and two boolean learning signals (`loopIdentified`, `interventionProposed`). Those two signals accumulate across turns in `GameState.recordLearningSignal()` — the win condition needs both to have been true at some point, not necessarily in the same turn.

**No auth, no database.** There are no user accounts and no persistence layer — `getGame()`/`resetGame()` in `gameState.ts` hold a single game in a module-scoped variable for the life of the Node process.

## Getting Started

### Prerequisites

- Node.js 18+
- npm (the repo ships a `package-lock.json`)
- An OpenAI API key — only required if you want to play against the real `gpt-4o` model; the app and the full test suite work offline in mock mode without one

### Installation

```bash
git clone <repository-url>
cd sealed-archive
npm install
```

### Environment variables

Copy the example file and fill in your own key:

```bash
cp .env.example .env.local
```

| Variable | Purpose |
|---|---|
| `OPENAI_API_KEY` | Server-side only, read in `src/lib/llmAgent.ts`. Required unless `MOCK_MODE=true`. |
| `NEXT_PUBLIC_API_URL` | Base API URL exposed to the client (currently informational — the frontend calls relative paths). |
| `MOCK_MODE` | When `true`, every turn is answered from `config/mock_responses.json` instead of calling OpenAI, at zero cost. |

### Running

```bash
npm run dev     # start the dev server at http://localhost:3000
npm run build   # production build
npm start       # run the production build
```

### Testing

```bash
npm test              # run the Jest suite (48 tests, forces MOCK_MODE=true)
npm run test:coverage # same, with coverage over src/lib and src/app/api
```

`tests/setup.ts` forces `MOCK_MODE=true` for every test run, so the suite never calls the real API regardless of what's in `.env.local`.

### Linting

```bash
npm run lint
```

## Documentation

- [`docs/architecture.md`](docs/architecture.md) — request-flow diagram and layer responsibilities
- [`docs/design-memo.md`](docs/design-memo.md) — design decisions and tradeoffs
- [`docs/system_prompt_template.md`](docs/system_prompt_template.md) — the exact system prompt template sent to `gpt-4o`
- [`docs/performance_summary.md`](docs/performance_summary.md) — measured mock-mode latency/token/cost numbers, and estimated real-API figures
- [`docs/demo_script.md`](docs/demo_script.md) — a walkthrough script covering the win path, an alternate path, and a prompt-injection attempt
- [`DEVELOPMENT.md`](DEVELOPMENT.md) — tooling and AI-assistance disclosure
- [`evaluations/results.md`](evaluations/results.md) — test suite results by category

## Known limitations

- Game state is a single in-memory instance per server process — it does not support multiple concurrent players and is lost on restart.
- The prompt-injection filter in `security.ts` is pattern/keyword-based, not model-based, so it will not catch every possible phrasing.
- `estimateTokens()` in `utils.ts` is a `length / 4` heuristic, not a real tokenizer count.
- Performance figures in `docs/performance_summary.md` are measured from the mock-mode path; real `gpt-4o` latency/cost were not benchmarked live as part of this repo.
