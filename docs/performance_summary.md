# Performance Summary

## What was actually measured vs. estimated

No real `gpt-4o` API calls were made during development or testing — all
measurements below come from the deterministic `MOCK_MODE=true` path
(`config/mock_responses.json` + `lib/llmAgent.ts`'s `getMockResponse`), which
is what the test suite and `npm run dev` demo path use by default. This is a
disclosed limitation, not an oversight: it keeps development, testing, and
demoing at zero API cost, per the project rules' cost-discipline guidance.

### Actual measurements (mock mode, 5-turn sample playthrough)

| Turn | Latency (ms) | Est. tokens | Est. cost (USD) |
|---|---|---|---|
| 1 | 1 | 45 | $0.00057 |
| 2 | 0 | 36 | $0.00045 |
| 3 | 0 | 44 | $0.00055 |
| 4 | 0 | 42 | $0.00053 |
| 5 | 0 | 35 | $0.00045 |

- **Latency:** min 0ms, max 1ms, avg 0.2ms. This reflects local
  object mutation and JSON lookup only — it does not include real network or
  model-inference latency.
- **Tokens/turn:** min 35, max 45, avg 40.4 — well under the 400-token budget
  in the project rules (measured via a `length / 4` heuristic in
  `lib/utils.ts`, not a real tokenizer).
- **Cost/turn:** avg $0.00051 in mock-mode heuristic terms.

### Estimated real-API figures (not measured — from OpenAI's published `gpt-4o` pricing and the project's cost target)

| Metric | Target (project rules) | Estimate |
|---|---|---|
| Latency per turn | < 5s (< 3s ideal) | Typical `gpt-4o` chat completions of this size: ~1-3s |
| Tokens per turn | < 400 (< 500 acceptable) | System prompt (~250-300 tokens with episodic memory) + response (~100-150 tokens) ≈ 350-450 |
| Cost per playthrough (~10 turns) | < $0.25 (< $0.20 ideal) | ~$0.20-0.25, per the requirements doc's own estimate at $5/1M input + $15/1M output |

If/when a real `OPENAI_API_KEY` is supplied and `MOCK_MODE=false`, the same
`latencyMs`/`tokensUsed` fields in `ActionResult` will report real, measured
values from that call — the instrumentation is already wired for it in
`lib/llmAgent.ts`'s `finalize()`; only the numbers above are currently mock-derived.

## Test suite performance

- 48/48 tests, full suite runtime ≈ 1s (`npm test`), well under the "< 30s
  per test" rule.
