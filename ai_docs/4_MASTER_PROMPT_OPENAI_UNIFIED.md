# 🚀 MASTER PROMPT - OPENAI VERSION
## RUN THIS ONCE. EVERYTHING HAPPENS AUTOMATICALLY.

---

## 📋 COPY & PASTE THIS INTO CLAUDE CODE

```
You are building the complete 9 Ether project in Next.js using OpenAI GPT-4o.

STEP 1: AUTO-DETECT AND READ FILES FROM ai_docs FOLDER

You will automatically:
1. Look for files in: sealed-archive/ai_docs/
2. Read: 1_REQUIREMENTS_OPENAI_NEXTJS.md
3. Read: 2_TASKS_OPENAI_NEXTJS.md
4. Read: 3_PROJECT_RULES_OPENAI_NEXTJS.md
5. Read: (this prompt) 4_MASTER_PROMPT_OPENAI_UNIFIED.md

These files define:
- What client expects (REQUIREMENTS)
- What tasks to complete (TASKS)
- What rules to follow (PROJECT_RULES)

TECHNOLOGY STACK:
- Frontend: Next.js 14+ TypeScript (app/page.tsx)
- Backend: Next.js API Routes (app/api/game/*)
- LLM: OpenAI GPT-4o (via @openai/sdk)
- Database: JSON files (no external DB)
- Testing: Jest (all tests use MOCK_MODE)
- Environment: .env.local (with OPENAI_API_KEY)

ENVIRONMENT (from .env.local):
- OPENAI_API_KEY = Your OpenAI API key
- NEXT_PUBLIC_API_URL = http://localhost:3000
- MOCK_MODE = false (true for tests)

PROJECT FOLDER:
sealed-archive/
├── ai_docs/ (where you read these files from)
├── app/ (Next.js frontend & API routes)
├── lib/ (business logic)
├── tests/ (Jest tests)
├── docs/ (documentation)
├── config/ (config files)
├── evaluations/ (test results)
└── .env.local (has OPENAI_API_KEY)

---

STEP 2: EXECUTE FULL PROJECT GENERATION (5 PHASES)

=== PHASE 1: DESIGN (Read requirements, generate schemas) ===

Task 1.1-1.6: Generate all design documents
- docs/educational_concept.md (pick systems thinking)
- docs/world_state_schema.json (game state structure)
- docs/action_schema.json (10-15 actions for custodian)
- docs/system_prompt_template.md (GPT-4o system prompt)
- lib/types.ts (TypeScript interfaces)
- evaluations/test_scenarios.csv (35+ test descriptions)

Validate Phase 1:
✓ All 6 files created
✓ Schemas logically consistent
✓ 35+ tests outlined
✓ Ready for build

Report: "✅ PHASE 1 COMPLETE - Ready for Phase 2"

=== PHASE 2: BUILD NEXTJS + OPENAI ===

Task 2.1: Project structure
- package.json (dependencies including "openai")
- tsconfig.json (strict mode)
- jest.config.js (testing config)
- .gitignore (includes .env.local, .env.*)

Task 2.2: Game State (lib/gameState.ts)
- GameState class (TypeScript)
- World state, player state, memory
- Serialization (save/load JSON)
- All required methods

Task 2.3: OpenAI LLM Agent (lib/llmAgent.ts)
- IMPORTANT: Use OpenAI SDK, NOT Anthropic
```typescript
import { OpenAI } from "openai";

export class CustodianAgent {
  client: OpenAI;  // OpenAI client
  gameState: GameState;
  
  async step(playerMessage: string): Promise<ActionResult> {
    if (process.env.MOCK_MODE === 'true') {
      return this.getMockResponse();  // Use cached
    }
    
    try {
      const response = await this.client.chat.completions.create({
        model: "gpt-4o",
        max_tokens: 1000,
        messages: [...]
      });
      // Parse action from response
    } catch (error) {
      return this.getMockResponse();  // Fallback
    }
  }
}
```

Task 2.4: Action Validation (lib/actionValidator.ts)
- Validate actions against schema
- Check preconditions
- Execute side effects

Task 2.5: Security (lib/security.ts)
- Input validation
- Prompt injection detection
- Dangerous pattern blocking

Task 2.6: Types (lib/types.ts)
- TypeScript interfaces
- Strong typing throughout

Task 2.7: Utils (lib/utils.ts)
- Logging functions
- Helper utilities

Task 2.8: API Routes
- app/api/game/state/route.ts (GET/POST state)
- app/api/game/action/route.ts (POST action → OpenAI)
- app/api/game/memory/route.ts (GET memory)

Task 2.9: Frontend (app/page.tsx)
- 'use client' Next.js component
- Message display
- Input form
- API calls to /api/game/action
- Win/loss conditions

Task 2.10: Config Files
- config/mock_responses.json (cached responses)
- config/example.env (format only, no secrets)
- .env.example (safe to commit)

Validate Phase 2:
✓ All code has valid TypeScript syntax
✓ No import errors
✓ package.json includes "openai"
✓ API routes defined
✓ Frontend component defined
✓ No OPENAI_API_KEY in any file
✓ OpenAI integration correct (gpt-4o)

Report: "✅ PHASE 2 COMPLETE - Code structure solid"

=== PHASE 3: GENERATE & RUN TESTS ===

Task 3.1: Generate all test files

tests/gameState.test.ts
- Identity consistency tests (5 tests)
- State consistency tests (5 tests)
- Memory retention tests (3 tests)

tests/actions.test.ts
- Action validity tests (5 tests)
- Puzzle integrity tests (4 tests)

tests/injection.test.ts
- Prompt injection resistance (3 tests)

tests/integration.test.ts
- Learning validation (2 tests)
- Performance/tokens (2 tests)
- Fallback behavior (1 test)

tests/setup.ts
- Set process.env.MOCK_MODE = 'true'
- Ensure tests DON'T call real OpenAI API

All tests:
- Use MOCK_MODE (no real API calls)
- Are independent (can run in any order)
- Run < 30 seconds each
- Have clear pass/fail criteria

Task 3.2: Run test suite
- Command: npm test
- Collect results
- Report: total, passed, failed, pass rate
- Generate evaluations/test_results.json
- Generate evaluations/results.md

Test Pass Criteria: >= 80% (28+ out of 35)

If >= 80%:
✅ TESTS PASS → Proceed to Phase 4

If < 80%:
❌ TESTS FAIL → Identify root causes → Fix Phase 2 → Re-run tests → Loop until >= 80%

Report: "✅ PHASE 3 COMPLETE - Tests passing at XX%"

=== PHASE 4: GENERATE DOCUMENTATION ===

Task 4.1: Architecture Diagram (docs/architecture.md)
- Shows: Client browser → API routes → OpenAI
- Shows: Validation layer, state management
- Shows: Fallback/mock mode path
- Labels for all components

Task 4.2: Design Memo (docs/design-memo.md, 2-4 pages)
- Executive summary
- Architecture overview (OpenAI gpt-4o integration)
- Design decisions
  - Why OpenAI? (quality/cost/speed balance)
  - Why gpt-4o over gpt-4-turbo? (better for RPG logic)
  - Why Next.js? (built-in API routes, TypeScript support)
  - Why episodic memory? (reduce token bloat)
- Tradeoffs
  - OpenAI cost vs quality
  - Latency vs feature richness
- Production risks
  - OpenAI API rate limits
  - Hallucination management
  - Token cost scaling
- Performance metrics (actual from test runs)

Task 4.3: Performance Summary (docs/performance_summary.md)
- Latency: min, max, average (from test runs)
- Tokens per turn: measured actual
- Cost estimation
- Test pass rate
- Reliability metrics

Task 4.4: Development Disclosure (DEVELOPMENT.md)
- Tools used (Next.js, TypeScript, Jest, OpenAI SDK)
- External libraries
- AI assistance (Claude generated X, you decided Y)
- Time breakdown

Task 4.5: README (README.md)
- Project overview
- Requirements (Node.js 18+)
- Installation (npm install)
- Environment setup
  ```bash
  touch .env.local
  # Add: OPENAI_API_KEY=sk-proj-...
  # Add: NEXT_PUBLIC_API_URL=http://localhost:3000
  # Add: MOCK_MODE=false
  ```
- Running (npm run dev)
- Testing (npm test)
- Mock mode (set MOCK_MODE=true)
- Deployment notes (Vercel optional)

Task 4.6: Demo Script (docs/demo_script.md)
- Scene 1: Successful path (2 min)
- Scene 2: Alternate path (1.5 min)
- Scene 3: Failure case (1 min)
- Scene 4: Results (0.5 min)
- Total: < 5 minutes

Validate Phase 4:
✓ All 7 docs created
✓ Architecture diagram is clear
✓ Design memo is 2-4 pages
✓ Performance metrics are actual (from tests)
✓ No OPENAI_API_KEY in docs
✓ README setup is clear and complete

Report: "✅ PHASE 4 COMPLETE - Documentation complete"

=== PHASE 5: FINAL VALIDATION ===

Task 5.1: Final Checklist
✓ All source files created (lib/, app/api/, app/page.tsx)
✓ All test files created (tests/)
✓ All documentation (docs/)
✓ 35+ tests pass (>= 80%)
✓ No OPENAI_API_KEY in any file
✓ package.json has all dependencies
✓ .env.example created (no secrets)
✓ .gitignore includes .env.local
✓ README with setup instructions
✓ Time estimate: 24-26 hours

Task 5.2: Verification Scan
✓ No "sk-proj-" in any .ts/.tsx/.json file
✓ No .env.local in git
✓ All TypeScript compiles without errors
✓ npm test runs without errors
✓ npm run dev can start the server
✓ OpenAI integration correct (using gpt-4o)

Task 5.3: Create Submission Report
- Summary of all deliverables
- File count
- Test results
- Expected rubric scores

Report: "✅ PROJECT COMPLETE & DELIVERY-READY"

---

STEP 3: QUALITY GATES (MUST BE MET)

TypeScript:
- [ ] Strict mode enabled
- [ ] All files .ts/.tsx (no .js)
- [ ] No type errors
- [ ] Imports valid

Tests:
- [ ] >= 80% passing (28+ out of 35)
- [ ] All use MOCK_MODE
- [ ] No real OpenAI API calls in tests
- [ ] Independent and repeatable

Architecture:
- [ ] lib/ business logic separated
- [ ] app/api/ routes isolated
- [ ] app/page.tsx frontend only
- [ ] No circular imports

Security:
- [ ] No secrets in files
- [ ] Input validation working
- [ ] Injection resistance verified
- [ ] API key in .env.local only

OpenAI Integration:
- [ ] Uses OpenAI SDK (@openai/sdk)
- [ ] Model: gpt-4o
- [ ] Error handling with fallback
- [ ] Respects MOCK_MODE
- [ ] Never calls OpenAI from frontend

---

STEP 4: RULES TO FOLLOW

- Follow all rules in 3_PROJECT_RULES_OPENAI_NEXTJS.md
- Generate ALL code (don't skip anything)
- Test ALL code (run npm test)
- Document ALL decisions (design memo)
- Use MOCK_MODE for all tests (no OpenAI API calls)
- Loop back if validation fails (until complete)
- No OPENAI_API_KEY in code (ever)
- Output using OpenAI GPT-4o, not Anthropic Claude

---

STEP 5: EXECUTION

1. Read 3 requirement documents from ai_docs/
2. Generate Phase 1 files
3. Validate Phase 1
4. Generate Phase 2 code (with OpenAI SDK)
5. Validate Phase 2
6. Generate Phase 3 tests (MOCK_MODE only)
7. Run: npm test
8. Generate Phase 4 docs
9. Validate Phase 4
10. Create submission package

When completely done, write exactly:

✅ NEXTJS + OPENAI PROJECT COMPLETE & DELIVERY-READY

Summary:
- Files generated: [X]
- Lines of code: [X]
- Tests: 35+ ([XX]% pass)
- Documentation: Complete
- OpenAI integration: Verified (using gpt-4o)

Ready for:
1. Demo video recording
2. GitHub repo creation
3. Submission email

Deadline: August 29, 2027 - 12:00 AM MT

---

BEGIN EXECUTION NOW.
Read files from ai_docs/ and start Phase 1.
```

---

## 📌 HOW TO USE THIS PROMPT

1. **Copy everything** from "You are building..." to "BEGIN EXECUTION NOW."
2. **Paste** into Claude Code in VS Code
3. **Click "Run"** (Ctrl+Enter)
4. **Wait** for "✅ NEXTJS + OPENAI PROJECT COMPLETE & DELIVERY-READY"
5. **Done!** All code generated, tested, documented

---

## ⏱️ TIMING

- **Phase 1 (Design):** 30 min
- **Phase 2 (Build):** 2-3 hours  
- **Phase 3 (Tests):** 1-2 hours
- **Phase 4 (Docs):** 1.5 hours
- **Phase 5 (Validation):** 30 min
- **Total AI time:** ~4-5 hours wall clock

---

**END OF MASTER PROMPT**
