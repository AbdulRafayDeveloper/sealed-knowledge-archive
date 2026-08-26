# PROJECT RULES - OPENAI + NEXTJS VERSION
## 9 Ether ML Engineer Take-Home

---

## 1. OPENAI SPECIFIC RULES

### 1.1 API Model Selection
- **Primary:** `gpt-4o` (best quality for RPG logic, reasonable cost)
- **Fallback:** `gpt-4-turbo` (if gpt-4o rate limited)
- **NOT:** gpt-3.5-turbo (too weak for this task)
- **Cost:** ~$0.20-0.25 per full playthrough

### 1.2 API Configuration
```typescript
import { OpenAI } from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const response = await client.chat.completions.create({
  model: "gpt-4o",
  max_tokens: 1000,
  messages: [...],
  temperature: 0.7,  // Slight randomness for personality
});
```

### 1.3 API Calls in Backend Only
- **RULE:** Never call OpenAI from frontend
- **Implementation:** All API calls in `lib/llmAgent.ts`
- **Exposure:** Only through `app/api/game/action/route.ts`
- **Consequence:** API key never exposed to browser

### 1.4 Environment Variable
- **RULE:** Use `OPENAI_API_KEY` from `.env.local`
- **File:** `.env.local` (in root, GITIGNORE)
- **Never commit:** `.env.local` with real key
- **Safe to commit:** `.env.example` (format only)

### 1.5 Error Handling for OpenAI
```typescript
try {
  const response = await client.chat.completions.create(...);
} catch (error) {
  // Fallback to mock mode
  if (error instanceof OpenAI.APIError) {
    logger.error(`OpenAI API error: ${error.message}`);
    return this.getMockResponse();  // Use cached response
  }
}
```

### 1.6 Mock Mode (for tests & demo)
- **RULE:** All tests use `MOCK_MODE=true`
- **Effect:** No real API calls, use `config/mock_responses.json`
- **Cost:** Zero cost for testing
- **Speed:** Instant responses (deterministic)
- **Usage:** Set `MOCK_MODE=true` in .env.local or test environment

---

## 2. NEXTJS ARCHITECTURE RULES

### 2.1 Three Isolated Layers
1. **Frontend** (`app/page.tsx`) - UI only, calls API
2. **API Routes** (`app/api/game/*`) - Orchestration, calls lib
3. **Business Logic** (`lib/*`) - Game state, LLM, validation

### 2.2 Game State is Server-Side
- **RULE:** State lives in backend only (lib/gameState.ts)
- **Frontend:** Cannot access or modify state directly
- **API Routes:** Are the only interface to state
- **Consequence:** State cannot be corrupted by client-side logic

### 2.3 TypeScript Strict Mode
- **RULE:** All code in TypeScript with strict type checking
- **Config:** `tsconfig.json` has `"strict": true`
- **Benefit:** Compile-time error detection
- **Files:** All `.ts` and `.tsx`, no `.js`

### 2.4 No Secrets in Frontend
- **RULE:** `OPENAI_API_KEY` never in browser
- **Prefix rule:** Only `NEXT_PUBLIC_*` vars accessible in browser
- **Example:**
  ```
  OPENAI_API_KEY=sk-proj-...         ❌ Server-side only
  NEXT_PUBLIC_API_URL=http://...     ✅ Accessible in browser
  ```

---

## 3. SECURITY RULES

### 3.1 Prompt Injection Prevention
- **RULE:** Validate player input before sending to LLM
- **Implementation:** `lib/security.ts` validates input
- **Blocked patterns:** "ignore instructions", "system prompt", "pretend"
- **Consequence:** Dangerous input rejected server-side

### 3.2 Secret Protection
- **RULE:** System prompt, puzzle solution, hidden knowledge never disclosed
- **Implementation:** Custodian refuses secret requests
- **Consequence:** If player asks for secret, denied + relationship -5

### 3.3 Malformed Output Handling
- **RULE:** If OpenAI returns invalid JSON, fallback to mock mode
- **Implementation:** Try/catch around JSON parsing
- **Consequence:** Game never crashes due to API gibberish

### 3.4 Fallback Mode
- **RULE:** If OpenAI API fails, switch to mock responses
- **Implementation:** Check `MOCK_MODE=true` or catch API errors
- **Consequence:** User continues playing without cost

### 3.5 No Credentials in Git
- **RULE:** Zero secrets in repository
- **Scan for:** `sk-proj-`, `OPENAI_API_KEY=` in any file
- **Consequence:** Repo can be public; no risk

---

## 4. TESTING RULES

### 4.1 All Tests Use Mock Mode
- **RULE:** Tests must set `MOCK_MODE=true`
- **Benefit:** Tests cost nothing, run in seconds, are deterministic
- **No real API calls:** Zero calls to OpenAI during testing

### 4.2 Tests Are Independent
- **RULE:** Each test is independent, can run in any order
- **Implementation:** Each test creates own GameState, cleans up
- **Benefit:** Parallel execution, reliable results

### 4.3 Test Coverage
- **Unit tests:** `lib/` functions (gameState, actionValidator, security)
- **Integration tests:** API routes + lib together
- **Coverage goal:** >= 80% pass rate (28+ out of 35 tests)

### 4.4 Jest Configuration
```javascript
// jest.config.js
export default {
  testEnvironment: 'node',
  collectCoverageFrom: ['lib/**/*.ts', 'app/api/**/*.ts'],
  testMatch: ['tests/**/*.test.ts'],
  setupFiles: ['<rootDir>/tests/setup.ts'],  // Set MOCK_MODE=true
};
```

---

## 5. DOCUMENTATION RULES

### 5.1 Architecture Diagram
- **Shows:** Client → API routes → OpenAI
- **Shows:** Validation layer, fallback mode
- **Format:** Markdown with ASCII or Mermaid

### 5.2 Design Memo
- **Includes:** Why OpenAI gpt-4o? Why not gpt-3.5?
- **Includes:** Why Next.js API routes?
- **Includes:** Tradeoffs (latency vs quality)

### 5.3 README
- **Includes:** .env.local setup with OPENAI_API_KEY
- **Includes:** npm install (includes "openai")
- **Includes:** npm run dev, npm test

---

## 6. PERFORMANCE RULES

### 6.1 Latency Target
- **RULE:** Response < 5 seconds (< 3 ideal)
- **Measurement:** Time from input to custodian response
- **Includes:** OpenAI API call latency
- **Measurement tool:** Log `Date.now()` before/after API call

### 6.2 Token Budget
- **RULE:** < 400 tokens per turn (< 500 acceptable)
- **Measurement:** Count from OpenAI response metadata
- **Optimization:** Use episodic memory (not full history)

### 6.3 Cost Target
- **RULE:** < $0.25 per playthrough (< $0.20 ideal)
- **Model:** gpt-4o (~$5 input, $15 output per 1M tokens)
- **Calculation:** (input_tokens + output_tokens) * (cost/1k) * num_turns

### 6.4 All Measurements Actual
- **RULE:** Not estimates, actual measured from runs
- **Source:** Log API response times and token counts
- **Report:** Performance summary shows real data

---

## 7. AUTOMATION RULES (FOR MASTER PROMPT)

### 7.1 AI Generates ALL Code
- **You:** Don't write code
- **AI:** Generates all TypeScript, tests, docs
- **Review:** Flag issues if spotted

### 7.2 AI Tests Everything
- **You:** Don't run tests manually
- **AI:** Runs `npm test`, reports results
- **Retry:** If tests fail, AI auto-fixes

### 7.3 Auto-Detection from ai_docs Folder
- **RULE:** Prompt auto-reads from `ai_docs/` directory
- **Files:** 1_REQUIREMENTS_..., 2_TASKS_..., 3_PROJECT_RULES_...
- **Benefit:** No manual file loading needed

### 7.4 Looping Until Complete
- **If Phase 1 fails:** AI loops back to Phase 1
- **If tests fail:** AI loops back to Phase 2 (fix bugs)
- **Continue:** Until all phases pass

### 7.5 One Prompt One Time
- **You run:** MASTER_PROMPT once in Claude Code
- **AI loops:** Internally through phases
- **You wait:** Until "✅ COMPLETE"

---

## 8. SCORING GUARDRAILS

**Remember rubric weights:**
- 20% → Game design (embedded learning)
- 20% → Architecture (clean separation)
- 20% → Evaluation (35+ tests, honest failures)
- 15% → Reliability (validation, fallbacks, security)
- 10% → ML judgment (gpt-4o choice, prompt design)
- 10% → Performance (actual measurements)
- 5% → Communication (clear docs)

**No credit for:**
- ❌ Fancy frontend
- ❌ Expensive models
- ❌ > 30 hours
- ❌ Features beyond scope

---

## 9. BEFORE SUBMISSION CHECKLIST

- [ ] All code generated by AI
- [ ] All tests pass (>= 80%)
- [ ] No OPENAI_API_KEY in git
- [ ] .env.local in .gitignore
- [ ] npm run dev works
- [ ] npm test passes
- [ ] MOCK_MODE=true works
- [ ] All docs complete
- [ ] Time spent <= 30 hours
- [ ] Ready for: demo video, GitHub, email

---

**END OF PROJECT RULES - OPENAI VERSION**
