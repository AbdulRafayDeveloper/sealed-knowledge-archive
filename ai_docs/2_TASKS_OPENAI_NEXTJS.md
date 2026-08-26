# TASK BREAKDOWN - OPENAI + NEXTJS VERSION
## 9 Ether ML Engineer Take-Home Project

**Total Tasks:** 24  
**Execution:** Single unified prompt (reads from ai_docs folder)  
**All generated:** YES (AI does 100%)  
**All tested:** YES (AI runs tests)  

---

## PHASE 1: DESIGN (4-5 hours)

### Tasks 1.1-1.6: Design & Architecture
1. Choose educational concept
2. Design world state model (TypeScript interfaces)
3. Design action schema (10-15 actions)
4. Design LLM prompt template (for GPT-4o)
5. Define validation rules
6. Create test scenario outline (35+ tests)

**Output Files:**
- docs/educational_concept.md
- docs/world_state_schema.json
- docs/action_schema.json
- docs/system_prompt_template.md
- lib/types.ts (TypeScript)
- evaluations/test_scenarios.csv

---

## PHASE 2: BUILD CORE (10-12 hours)

### Next.js Backend Files

**lib/gameState.ts**
- GameState class (TypeScript)
- World state management
- Serialization (save/load JSON)

**lib/llmAgent.ts** (OpenAI Version)
```typescript
import { OpenAI } from "openai";

export class CustodianAgent {
  client: OpenAI;  // OpenAI client
  gameState: GameState;
  
  constructor(gameState: GameState, mockMode?: boolean)
  async step(playerMessage: string): Promise<ActionResult>
  // Calls: client.chat.completions.create({model: "gpt-4o"})
}
```

**lib/actionValidator.ts**
- Validate actions against schema
- Check preconditions
- Execute side effects

**lib/security.ts**
- Input validation
- Injection detection
- Sanitization

**lib/types.ts**
- TypeScript interfaces
- Strong typing

**API Routes**
- app/api/game/state/route.ts (GET/POST)
- app/api/game/action/route.ts (POST - calls OpenAI)
- app/api/game/memory/route.ts (GET)

**Frontend**
- app/page.tsx (Next.js client component)
- Simple text-based game UI
- Calls `/api/game/action` endpoint

**Config**
- config/mock_responses.json
- .env.example (format only)
- package.json (dependencies)
- jest.config.js (testing)

---

## PHASE 3: TESTING (4-5 hours)

### 35+ Tests (All use MOCK_MODE)

**Test Files:**
- tests/gameState.test.ts (Identity, State, Memory)
- tests/actions.test.ts (Action validity, Puzzle)
- tests/injection.test.ts (Injection resistance)
- tests/integration.test.ts (E2E, Performance, Fallback)
- tests/learning.test.ts (Learning validation)

**Key Requirement:** Tests must NOT call real OpenAI API
- Set MOCK_MODE=true in test environment
- Use cached responses from mock_responses.json
- Each test < 30 seconds
- All tests independent

**Pass Criteria:** >= 80% (28+ out of 35 tests)

---

## PHASE 4: DOCUMENTATION (2-4 hours)

### Required Documentation

1. **docs/architecture.md**
   - Shows: Client → API routes → OpenAI
   - Shows: Validation layer, fallback, mock mode

2. **docs/design-memo.md** (2-4 pages)
   - Executive summary
   - Architecture & decisions
   - Tradeoffs (OpenAI gpt-4o vs gpt-4-turbo)
   - Production risks
   - Performance metrics

3. **docs/performance_summary.md**
   - Actual latency (measured)
   - Tokens per turn
   - Cost estimation
   - Test pass rate

4. **DEVELOPMENT.md**
   - Tools used (Next.js, TypeScript, OpenAI SDK)
   - External dependencies
   - AI assistance disclosure
   - Time breakdown

5. **README.md**
   - Setup instructions
   - Environment variables (.env.local)
   - Running (npm run dev)
   - Testing (npm test)
   - Mock mode (MOCK_MODE=true)

6. **docs/demo_script.md**
   - Video walkthrough script
   - 4 scenes < 5 minutes total

---

## PHASE 5: SUBMISSION (0.5-1 hour)

### Final Steps
1. Verify all code generated
2. Confirm all tests pass (>= 80%)
3. Verify no OPENAI_API_KEY in git
4. Create submission package
5. Ready for: demo video, GitHub, email

---

## EXECUTION SEQUENCE

**The unified prompt will:**

```
1. Read files from ai_docs/ folder automatically
2. Check which files exist (REQUIREMENTS, TASKS, RULES, MASTER_PROMPT)
3. Generate Phase 1 (Design documents)
4. Validate Phase 1
5. Generate Phase 2 (Next.js code with OpenAI)
6. Validate Phase 2 (syntax, imports, TS strict)
7. Generate Phase 3 (35+ Jest tests)
8. Run: npm test (all tests use MOCK_MODE)
9. Generate Phase 4 (All documentation)
10. Validate Phase 4 (completeness)
11. Create submission package
12. Report: "✅ COMPLETE"
```

**You do:** Nothing. Just wait for "✅ COMPLETE" message.

---

**END OF TASKS - OPENAI VERSION**
