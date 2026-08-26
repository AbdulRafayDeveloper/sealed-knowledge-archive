# 9 ETHER ML ENGINEER TAKE-HOME
## OPENAI + NEXT.JS VERSION - REQUIREMENTS

**Client:** Woods Entertainment Group / Equilibrium AI Technologies  
**Project:** Sealed Knowledge Archive (AI-Native RPG/Puzzle Vertical Slice)  
**Tech Stack:** Next.js 14+ TypeScript + OpenAI GPT-4o  
**Deadline:** August 29, 2027 - 12:00 AM Mountain Time  
**Submission Email:** mewtou@gmail.com  

---

## OPENAI CONFIGURATION

### Environment Variables (in .env.local)
```
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx
NEXT_PUBLIC_API_URL=http://localhost:3000
MOCK_MODE=false
```

### API Model
- **Primary:** `gpt-4o` (best quality/cost balance)
- **Fallback:** `gpt-4-turbo` (if gpt-4o unavailable)
- **Mock mode:** Use cached responses (MOCK_MODE=true)

### SDKs
```bash
npm install openai axios dotenv
```

### Cost Estimate
- Input tokens: $5/1M tokens
- Output tokens: $15/1M tokens
- **Expected per playthrough:** $0.20-0.25

---

## CORE REQUIREMENTS (Same as Python/Anthropic Version)

### 1. Playable Vertical Slice
- AI custodian with consistent identity
- Player must learn educational concept to progress
- Multiple solution paths (negotiation, evidence, puzzle-solving, trading)
- Consequence-based failure states
- Memory persists across turns

### 2. Educational Concept
Choose ONE:
- **Systems thinking** (feedback loops, cause-effect)
- **Logic/mathematics** (deductive reasoning)
- **Engineering** (resource allocation, trade-offs)
- **Ethics** (decision-making consequences)
- **Scientific reasoning** (hypothesis testing)

**Requirement:** Victory requires LEARNING, not guessing.

### 3. AI Custodian Behavior
- Consistent identity & personality
- Knowledge boundaries enforced
- Remembers player actions
- Makes decisions affecting gameplay
- Refuses to reveal secrets
- Distinguishes reasoning from manipulation

### 4. Structured Actions
```
ALLOW_ACCESS, DENY_ACCESS, REVEAL_CLUE, OFFER_HINT,
OFFER_TRADEOFF, ASSIGN_TASK, UPDATE_RELATIONSHIP,
CALL_FOR_HELP, LOCK_SUBSYSTEM, END_CONVERSATION
```

### 5. State Management
- Authoritative world state (server-side only)
- Custodian private knowledge
- Player state
- Episodic memory (last 10 actions)
- Puzzle state
- Learning demonstrated

### 6. Testing & Evaluation
- **35+ automated test scenarios**
- Mock mode (no real API calls)
- >= 80% pass rate target
- Document failures honestly
- Coverage: identity, boundaries, actions, state, memory, puzzle, injection, learning, performance

### 7. Documentation
- Architecture diagram
- Design memo (2-4 pages)
- Performance metrics (actual measured)
- Development disclosure
- README with setup
- Demo script

---

## NEXTJS FOLDER STRUCTURE

```
sealed-archive/
├── ai_docs/
│   ├── 1_REQUIREMENTS_OPENAI_NEXTJS.md (this file)
│   ├── 2_TASKS_OPENAI_NEXTJS.md
│   ├── 3_PROJECT_RULES_OPENAI_NEXTJS.md
│   ├── 4_MASTER_PROMPT_OPENAI_UNIFIED.md
│   └── 5_YOUR_STEPS_OPENAI_NEXTJS.md
├── app/
│   ├── api/game/
│   │   ├── state/route.ts
│   │   ├── action/route.ts
│   │   └── memory/route.ts
│   ├── page.tsx
│   └── layout.tsx
├── lib/
│   ├── gameState.ts
│   ├── llmAgent.ts (uses OpenAI SDK)
│   ├── actionValidator.ts
│   ├── security.ts
│   ├── types.ts
│   └── utils.ts
├── tests/
│   ├── gameState.test.ts
│   ├── actions.test.ts
│   ├── injection.test.ts
│   └── integration.test.ts
├── docs/
│   ├── architecture.md
│   ├── design-memo.md
│   └── (etc)
├── config/
│   ├── mock_responses.json
│   └── example.env
├── evaluations/
│   ├── test_results.json
│   └── results.md
├── .env.local (has OPENAI_API_KEY)
├── .env.example
├── package.json
├── tsconfig.json
└── jest.config.js
```

---

## EVALUATION RUBRIC (Same 7 Categories)

| Category | Weight | Assessment |
|----------|--------|------------|
| Game/puzzle/learning design | 20% | AI drives decisions, puzzle valid |
| System architecture | 20% | Clean separation: state ≠ LLM ≠ validation |
| Evaluation discipline | 20% | 35+ tests, failures documented |
| Reliability/safety/integrity | 15% | Validation, fallbacks, injection resistance |
| Applied ML judgment | 10% | Model selection (gpt-4o), prompt design |
| Performance economics | 10% | Latency, tokens, cost (actual measured) |
| Technical communication | 5% | Clear docs, assumptions, tradeoffs |

---

## NEXTJS + OPENAI SPECIFICS

### API Integration
- Use OpenAI SDK: `import { OpenAI } from "openai"`
- API calls in `lib/llmAgent.ts`
- Exposed via `app/api/game/action/route.ts`
- Never call OpenAI directly from frontend
- All API calls server-side

### Error Handling
- Try/catch around all API calls
- Fallback to mock mode on error
- Log failures to `logs/game.log`
- Return meaningful error messages

### Mock Mode
- When `MOCK_MODE=true`: Use cached responses from `config/mock_responses.json`
- Tests always use mock mode
- Demo can use mock mode if budget limited

---

## SUBMISSION CHECKLIST

- [ ] Runnable Next.js app (npm run dev)
- [ ] All API routes functional
- [ ] 35+ passing tests (npm test)
- [ ] Full documentation complete
- [ ] Demo video recorded (< 5 min)
- [ ] No OPENAI_API_KEY in git
- [ ] .env.local in .gitignore
- [ ] README.md with clear setup
- [ ] DEVELOPMENT.md with disclosures

---

**END OF REQUIREMENTS - OPENAI VERSION**
