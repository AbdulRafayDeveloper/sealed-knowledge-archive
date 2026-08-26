# Design Memo — Sealed Knowledge Archive

## Executive summary

Sealed Knowledge Archive is a small AI-native RPG/puzzle vertical slice built
on Next.js (TypeScript, App Router) with an OpenAI `gpt-4o` custodian
character. The player must demonstrate systems-thinking (identifying a
reinforcing feedback loop and proposing an intervention that breaks it,
rather than a symptom fix) to win. Server-side validation is authoritative:
the LLM's proposed actions are suggestions only, never a source of truth for
whether access is granted.

## Architecture overview

See `docs/architecture.md` for the full diagram. In short: browser →
Next.js API routes → `CustodianAgent` (mock or real `gpt-4o`) →
`actionValidator` (authoritative gate) → `GameState` (server-side singleton).
The OpenAI SDK is only ever invoked from `lib/llmAgent.ts`, itself only ever
invoked from server-side API routes — the API key never reaches the browser.

## Design decisions

**Why OpenAI `gpt-4o`?** It is the best available balance of instruction-
following (needed to reliably emit structured JSON with an `action` field
from a fixed enum) and cost for a short RPG turn, per the brief's own cost
target (~$0.20-0.25/playthrough). `gpt-3.5-turbo` was ruled out as too weak
for consistent multi-constraint JSON output plus in-character reasoning;
`gpt-4-turbo` is kept as a documented fallback model choice if `gpt-4o` is
rate-limited, since both share the same request/response shape.

**Why Next.js API routes instead of a separate backend?** The brief already
requires a Next.js frontend; API routes give a single deployable unit with
built-in TypeScript support and a clean way to keep `OPENAI_API_KEY`
server-side (Next.js only exposes `NEXT_PUBLIC_*`-prefixed env vars to the
client, which this project relies on directly).

**Why episodic memory (last 10 turns) instead of full history?** Full
conversation history would make the token budget grow unbounded across a
playthrough, violating the < 400 tokens/turn target. Capping at 10 entries
keeps the system prompt bounded while still giving the model enough context
to avoid contradicting its own recent narrative.

**Why is action validation server-side and separate from the LLM call?**
The brief explicitly requires the custodian to "distinguish reasoning from
manipulation." An LLM alone cannot be trusted as the sole gate for a win
condition — a sufficiently clever prompt could talk a model into proposing
`ALLOW_ACCESS` regardless of whether the player actually solved the puzzle.
`lib/actionValidator.ts` re-checks `puzzleState.learningDemonstrated`
independently of the model's claim, so the LLM's action is advisory, and the
validator is the actual authority. This is covered directly by
`tests/actions.test.ts`'s "an LLM-proposed ALLOW_ACCESS without learning is
overridden server-side" case.

**Why gate injection detection before the LLM call, not after?** Rejecting
an obviously adversarial message before it is ever sent to `gpt-4o` costs
zero tokens for what is very likely a wasted or hostile turn, and gives a
deterministic, testable response (`CALL_FOR_HELP`) instead of hoping the
model itself resists the injection every time.

## Tradeoffs

- **Mock-mode-by-default vs. always-live**: the project defaults to
  deterministic mock responses for tests and demo. This trades away
  "real" LLM personality variance in the default demo path for zero cost
  and 100% reproducible test results (see `docs/performance_summary.md` for
  the honest disclosure that latency/cost figures are mock-mode
  measurements, not real-API measurements).
- **Pattern-matching injection detection vs. a second LLM-based judge**: a
  regex/keyword approach (`lib/security.ts`) is fast, free, and fully
  testable, but is not foolproof against novel phrasings that don't match
  any known pattern. A second model call to classify injection attempts
  would likely be more robust but doubles per-turn cost and latency for a
  vertical slice where the budget is already tight.
- **Single in-memory `GameState` singleton vs. persisted/keyed sessions**:
  simplest possible state management for a single-player vertical slice
  demo; does not support multiple concurrent players or server restarts
  without losing progress. Acceptable for this scope; would need a real
  session store (cookie/JWT-keyed, backed by Redis or a DB) for production.

## Production risks

- **OpenAI API rate limits / outages** — mitigated by the mock-response
  fallback in `llmAgent.ts`'s `catch` block, but a sustained outage would
  mean every real turn silently degrades to the same canned responses.
- **Hallucination / malformed JSON from the model** — mitigated by
  `JSON.parse` inside a `try/catch` that falls back to a mock response
  rather than crashing; not mitigated against a syntactically valid but
  semantically wrong `action` value, which is why `actionValidator` exists
  as a second, independent check.
- **Token cost scaling** — currently bounded by the 10-entry episodic
  memory cap, but a much longer playthrough (many more than ~10 turns)
  would still linearly increase total session cost; no hard per-session
  cost ceiling is currently enforced.
- **In-memory state loss on server restart** — acceptable for a demo/take-
  home; would need externalized state for any real deployment.

## Performance metrics

See `docs/performance_summary.md`. Measured (mock-mode) figures: 0-1ms
latency, 35-45 tokens/turn, ~$0.0005/turn heuristic cost. Estimated
(real-API, from OpenAI's published `gpt-4o` pricing) figures: ~1-3s
latency/turn, ~350-450 tokens/turn, ~$0.20-0.25/full playthrough — both
within the project's stated targets.
