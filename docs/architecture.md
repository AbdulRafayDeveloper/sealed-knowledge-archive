# Architecture

## Overview

```
┌─────────────────────┐      fetch()       ┌──────────────────────────────┐
│  Browser (client)    │ ─────────────────▶ │  Next.js API Routes           │
│  src/app/page.tsx     │                    │  src/app/api/game/*/route.ts │
│  ("use client")       │ ◀───────────────── │  (server-only)                │
└─────────────────────┘      JSON response   └──────────────┬───────────────┘
                                                              │
                                                              ▼
                                              ┌──────────────────────────────┐
                                              │  lib/security.ts              │
                                              │  validatePlayerMessage()      │
                                              │  — injection pattern check    │
                                              └──────────────┬───────────────┘
                                          flagged │                │ clean
                                                   ▼                ▼
                                   short-circuit response   ┌───────────────────────┐
                                   (CALL_FOR_HELP, no LLM    │  lib/llmAgent.ts       │
                                    call, no cost)           │  CustodianAgent.step() │
                                                              └──────────┬────────────┘
                                                     MOCK_MODE=true or   │  MOCK_MODE=false
                                                     no client           │  and API key set
                                          ┌─────────────────────────────┴───────────────────┐
                                          ▼                                                  ▼
                          ┌────────────────────────────┐                    ┌────────────────────────────┐
                          │ config/mock_responses.json  │                    │  OpenAI SDK                 │
                          │ (deterministic, keyword-     │                    │  client.chat.completions    │
                          │  matched canned responses)   │                    │  .create({ model: "gpt-4o" })│
                          └──────────────┬──────────────┘                    └──────────────┬──────────────┘
                                          │                                     try/catch, JSON.parse
                                          │                                    on failure ──▶ falls back to
                                          │                                    config/mock_responses.json
                                          └──────────────────┬──────────────────────────────┘
                                                              ▼
                                              ┌──────────────────────────────┐
                                              │  lib/actionValidator.ts       │
                                              │  validateAction() — the       │
                                              │  AUTHORITATIVE gate. The       │
                                              │  model's action is only a     │
                                              │  suggestion; e.g. ALLOW_ACCESS │
                                              │  is rejected here unless       │
                                              │  puzzleState.learningDemonstrated│
                                              │  is already true.              │
                                              └──────────────┬───────────────┘
                                                              ▼
                                              ┌──────────────────────────────┐
                                              │  lib/gameState.ts             │
                                              │  GameState (server-side        │
                                              │  singleton, module-scoped)     │
                                              │  — applyAction(), addMemory(), │
                                              │  recordLearningSignal()        │
                                              └──────────────────────────────┘
```

## Layer responsibilities

1. **Frontend (`src/app/page.tsx`)** — UI only. Sends the player's raw text to
   `/api/game/action` and renders the returned narrative + win/loss banners.
   Never touches game state directly, never calls OpenAI, never sees
   `OPENAI_API_KEY` (it isn't `NEXT_PUBLIC_*`-prefixed, so Next.js will not
   inline it into client bundles).

2. **API routes (`src/app/api/game/*/route.ts`)** — thin orchestration.
   `action/route.ts` validates the request body, calls
   `CustodianAgent.step()`, and returns both the turn's result and the
   updated public state. `state/route.ts` exposes read/reset. `memory/route.ts`
   exposes the episodic memory list. All three run with
   `export const runtime = "nodejs"`, i.e. server-side only.

3. **Business logic (`src/lib/*.ts`)**:
   - `security.ts` — input sanitization + injection-pattern detection, run
     *before* any LLM call so a flagged message never reaches the model or
     costs a token.
   - `llmAgent.ts` — the only place that touches the OpenAI SDK. Chooses
     between the mock path and the real API path, parses/validates the
     model's JSON output, and calls into `actionValidator`/`gameState` to
     apply the turn.
   - `actionValidator.ts` — the authoritative rules layer. This is what
     "distinguishes reasoning from manipulation": even a maximally
     persuasive player message cannot force `ALLOW_ACCESS` because the
     validator checks server-side puzzle state, not the model's claim.
   - `gameState.ts` — the single source of truth for world/player/puzzle
     state, held as a module-scoped singleton (`getGame()`/`resetGame()`)
     for this vertical slice. Exposes a public view
     (`getPublicState()`) that strips `custodianKnowledge` and the two
     internal learning flags before anything reaches the client.
   - `utils.ts` — logging, token/cost estimation.

## Fallback / mock-mode path

`MOCK_MODE=true` (used by all automated tests, and available for the demo)
skips the OpenAI SDK entirely and answers from `config/mock_responses.json`
via keyword classification (`classifyMockKey` in `llmAgent.ts`). When
`MOCK_MODE=false`, a real call is attempted; on any error (network, rate
limit, malformed JSON) the same mock response bank is used as a fallback, so
the game can never crash or hang on an API failure.
