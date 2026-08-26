# Educational Concept — Systems Thinking

**Chosen concept:** Systems thinking (feedback loops, cause-effect reasoning).

## Why systems thinking

The Archive's premise (an environmental-control failure spiraling out of control)
is a natural vehicle for teaching **reinforcing vs. balancing feedback loops**
without any pre-existing domain knowledge, and it produces a single objectively
checkable "correct" answer — which the win condition depends on.

## The concept, in-fiction

The Archive's climate subsystem is failing: rising humidity is feeding mold
growth, and the mold's metabolic heat is raising the local temperature, which
raises humidity further. This is a **reinforcing feedback loop**:

```
humidity ↑ → mold growth ↑ → heat output ↑ → humidity ↑ (loop closes)
```

A surface-level fix — e.g. "run the dehumidifier harder," "add more fans," or
"increase cooling" — treats a symptom and does not break the loop; the system
re-establishes itself once the fix's effect decays. The correct, systems-thinking
fix identifies the **reinforcing loop itself** and proposes an intervention that
breaks it (e.g., physically isolating the mold's heat source from the humidity
sensor's feedback path, or removing the mold colony that drives the loop) rather
than fighting one symptom of it.

## Win condition tied to learning

The player wins only by:
1. Correctly identifying the causal loop (not just naming "humidity" or "mold"
   in isolation), **and**
2. Proposing an intervention that targets the loop's reinforcing mechanism,
   not a single variable in it.

Proposing a plausible-sounding but symptom-level fix (e.g. "turn up the AC")
is explicitly treated as *not* demonstrating learning — the Custodian will
push back, explain why the fix is temporary, and require another attempt.
This prevents the win condition from being satisfied by guessing or by
keyword-matching a "chemistry"-flavored answer instead of systems reasoning.

## Multiple solution paths

- **Evidence** — presenting a correct causal diagnosis directly.
- **Negotiation** — building relationship/trust with the Custodian across
  turns, which unlocks progressively larger hints.
- **Puzzle-solving** — using `OFFER_HINT` clues (partial loop diagrams) handed
  out by the Custodian to reconstruct the loop themselves.
- **Trading** — completing a small `ASSIGN_TASK` (e.g. reporting a sensor
  reading) in exchange for a clue via `OFFER_TRADEOFF`.

All four paths converge on the same requirement: the player must eventually
articulate the reinforcing loop and a loop-breaking intervention.
