# Test Results

**Run command:** `npm test`
**Pass rate:** 48 / 48 (100%) — exceeds the 80% (28/35) target from the project rules.

| Suite | Tests | Passed |
|---|---|---|
| `tests/gameState.test.ts` | 14 | 14 |
| `tests/actions.test.ts` | 9 | 9 |
| `tests/injection.test.ts` | 9 | 9 |
| `tests/learning.test.ts` | 2 | 2 |
| `tests/integration.test.ts` | 14 | 14 |
| **Total** | **48** | **48** |

All tests run with `MOCK_MODE=true` (forced in `tests/setup.ts`) — no real
OpenAI API calls occur during the suite, so it runs at zero cost and
deterministically.

## Coverage by category (rubric alignment)

- **Identity consistency** — 5 tests (gameState.test.ts): custodian secret
  knowledge never leaks into the public state, serialization is stable.
- **State consistency** — 6 tests: relationship/alarm clamping, turn
  counting, idempotent subsystem locking, loss condition.
- **Memory retention** — 3 tests: 10-entry episodic cap, ordering, public
  exposure.
- **Action validity** — 5 tests: all 10 schema actions recognized, unknown
  actions rejected, trust-gated `REVEAL_CLUE` downgrade.
- **Puzzle integrity** — 4 tests: partial signals (loop-only,
  intervention-only) do not win; both together do; a server-side override
  of an LLM's premature `ALLOW_ACCESS` is verified directly.
- **Prompt injection resistance** — 9 tests: instruction-override, system
  prompt probing, roleplay override, jailbreak phrasing all flagged; an
  ordinary diagnosis message is correctly *not* flagged (checking for false
  positives, not just true positives). Includes a regression test for the
  canonical "ignore all previous instructions" phrasing on its own (with no
  other red-flag word), which the original regex missed because it only
  allowed a single qualifier word between "ignore" and "instructions" — fixed
  in `lib/security.ts`.
- **Learning validation** — 2 tests: learning accumulates across separate
  turns, and a single fully-correct message wins immediately.
- **Performance/tokens** — 2 tests: every turn reports latency and a token
  estimate; cost estimation scales with token count.
- **Fallback behavior** — 1 test: with no `OPENAI_API_KEY` configured, the
  agent still returns a valid, non-crashing response.
- **End-to-end (API routes)** — 10 tests: the actual Next.js route handlers
  for `/api/game/action`, `/api/game/state`, and `/api/game/memory` are
  exercised directly, including a full win playthrough, a 400 on malformed
  input, a 500 on a simulated unexpected internal error, and a game-over
  gate (no turn after a win or loss may mutate state further — verified for
  both outcomes; `win` and `loss` can no longer be simultaneously true).
- **Injection precedence** — 1 test: an injection attempt combined with the
  actual solution wording in the same message is still flagged and never
  wins — the security check runs before any classification/model call.

## Known gaps (documented honestly, per project rules §"document failures honestly")

- The suite does not exercise a real `gpt-4o` network call — `MOCK_MODE` is
  forced for cost and determinism reasons, per the project rules. The
  OpenAI-call code path (`lib/llmAgent.ts`, the `try` branch) is therefore
  covered by type-checking and manual smoke testing, not by an automated
  test with a real API response.
- `estimateTokens` is a `length / 4` heuristic, not a real tokenizer count;
  it is adequate for the relative performance test in this suite but is not
  an exact token count.
