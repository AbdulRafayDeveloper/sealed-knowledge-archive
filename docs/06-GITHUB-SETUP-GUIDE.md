# GitHub Setup & First Commit Guide

Follow these steps to create your GitHub repository and push the sealed-archive code.

---

## Step 1: Create a GitHub Repository (Web Interface)

1. Go to [github.com/new](https://github.com/new)
2. **Repository name:** `sealed-archive`
3. **Description:** "AI-native RPG encounter vertical slice — Sealed Knowledge Archive (9 Ether ML Engineer take-home)"
4. **Public or Private:** Choose based on your preference
   - Private: Hidden from public search (recommended for interview take-homes)
   - Public: Visible, good for portfolio (check with 9 Ether if unsure)
5. **Initialize repository:** ❌ DO NOT check "Add a README" (we have one)
6. **Add .gitignore:** ❌ DO NOT add (we'll use our own)
7. Click **"Create repository"**

**Copy the repo URL** — it will look like:
```
https://github.com/YOUR_USERNAME/sealed-archive.git
```

---

## Step 2: Verify Local Project Structure

Before committing, ensure your local project has this structure:

```
sealed-archive/
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── favicon.ico
│   │   └── api/game/
│   │       ├── action/route.ts
│   │       ├── state/route.ts
│   │       └── memory/route.ts
│   └── lib/
│       ├── types.ts
│       ├── gameState.ts
│       ├── llmAgent.ts
│       ├── actionValidator.ts
│       ├── security.ts
│       └── utils.ts
├── tests/
│   ├── gameState.test.ts
│   ├── actions.test.ts
│   ├── injection.test.ts
│   ├── learning.test.ts
│   └── integration.test.ts
├── docs/
│   ├── DESIGN-MEMO.md
│   ├── EVALUATION-PACKAGE.md
│   ├── PERFORMANCE-SUMMARY.md
│   └── DEVELOPMENT-DISCLOSURE.md
├── evaluations/
│   └── (evaluation results, if any)
├── config/
│   └── mock_responses.json
├── ai_docs/
│   └── (requirement docs)
├── logs/
│   └── (game.log will be created at runtime)
├── node_modules/
│   └── (created by npm install)
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── jest.config.ts
├── .gitignore
├── .eslintrc.json
├── .env.example
├── .env.local                          ← NOT committed (in .gitignore)
├── README.md
└── public/
    └── (favicon, images, etc.)
```

**Verify in terminal:**
```bash
cd sealed-archive
ls -la
npm test   # Should show 48/48 passing
```

---

## Step 3: Create .gitignore (if not already present)

Create `sealed-archive/.gitignore`:

```
# Dependencies
node_modules/
.npm
package-lock.json
yarn.lock

# Environment variables
.env.local
.env.*.local
.env

# Build output
.next/
dist/
build/

# IDE & OS
.vscode/
.idea/
*.swp
*.swo
*~
.DS_Store
Thumbs.db

# Logs
logs/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Testing
.coverage/
coverage/

# Runtime
tmp/
temp/

# OS
*.pyc
__pycache__/
```

**Important:** `.env.local` (with OPENAI_API_KEY) should NOT be committed. It's in .gitignore already—verify it's not in your git repo:

```bash
git status | grep ".env"
# Should show nothing (or ".env.local" under .gitignore)
```

---

## Step 4: Initialize Git & Make First Commit

In your `sealed-archive/` folder, run:

```bash
# Initialize git repository
git init

# Add all files (respects .gitignore)
git add .

# Verify what will be committed
git status

# Make first commit
git commit -m "Initial commit: 9 Ether sealed-archive ML Engineer take-home

- Playable vertical slice with AI custodian NPC (gpt-4o)
- 48 automated tests (100% pass rate)
- Next.js 16 + TypeScript backend with structured AI actions
- Full state management, memory, and validation layers
- Educational puzzle embedded in RPG gameplay
- Graceful fallback on API failure (mock mode)
- Performance: ~1.5s latency, \$0.20-0.25 per playthrough
- Ready for evaluation and iteration

Tech stack: Next.js 14+, React 19, TypeScript 5, Tailwind CSS 4, OpenAI SDK, Jest
Tests: gameState, actions, injection, learning, integration (48 total)
Docs: design memo, evaluation package, performance summary, development disclosure"
```

**Verify the commit:**
```bash
git log --oneline
# Should show your commit message at the top
```

---

## Step 5: Link to GitHub Remote & Push

```bash
# Add GitHub as the remote repository
# Replace YOUR_USERNAME with your actual GitHub username
git remote add origin https://github.com/YOUR_USERNAME/sealed-archive.git

# Rename master to main (GitHub's new default)
git branch -M main

# Push to GitHub
git push -u origin main

# Verify it worked
git remote -v
# Should show:
# origin  https://github.com/YOUR_USERNAME/sealed-archive.git (fetch)
# origin  https://github.com/YOUR_USERNAME/sealed-archive.git (push)
```

---

## Step 6: Verify on GitHub

1. Go to `https://github.com/YOUR_USERNAME/sealed-archive`
2. Verify you see:
   - ✅ All source files (src/, tests/, docs/, etc.)
   - ✅ First commit message in commit history
   - ✅ README.md displayed on the main page
   - ✅ No `.env.local` visible (should be in .gitignore)
   - ✅ No `node_modules/` folder (should be in .gitignore)
   - ✅ `package.json`, `package-lock.json` visible

---

## Step 7: Add Descriptions & Optional Polish

### Add a GitHub Repository Description

1. On your repo page, click ⚙️ **Settings**
2. Under **Repository details**, add:
   - **Description:** "AI-native RPG with LLM custodian NPC — educational vertical slice"
   - **Website:** (optional, leave blank if none)
   - **Topics:** Add tags like `ai`, `game`, `llm`, `nextjs`, `typescript`, `education`
3. Save changes

### Add a GitHub Repository Shield (Optional but Professional)

In your `README.md`, after the title, add:

```markdown
[![Tests Passing](https://img.shields.io/badge/tests-48%2F48%20passing-brightgreen)]()
[![TypeScript](https://img.shields.io/badge/typescript-strict%20mode-blue)]()
[![Next.js](https://img.shields.io/badge/next.js-16.3.2-black)]()
```

---

## Step 8: Prepare Submission Links

Once pushed, gather these URLs for your submission email:

| Item | URL Format |
|------|-----------|
| **GitHub Repository** | `https://github.com/YOUR_USERNAME/sealed-archive` |
| **Architecture Diagram** | `https://github.com/YOUR_USERNAME/sealed-archive/blob/main/docs/ARCHITECTURE.svg` |
| **Design Memo** | `https://github.com/YOUR_USERNAME/sealed-archive/blob/main/docs/DESIGN-MEMO.md` |
| **Evaluation Package** | `https://github.com/YOUR_USERNAME/sealed-archive/blob/main/docs/EVALUATION-PACKAGE.md` |
| **Performance Summary** | `https://github.com/YOUR_USERNAME/sealed-archive/blob/main/docs/PERFORMANCE-SUMMARY.md` |
| **Development Disclosure** | `https://github.com/YOUR_USERNAME/sealed-archive/blob/main/docs/DEVELOPMENT-DISCLOSURE.md` |

---

## Step 9: Record Demo Video

Record a <5 minute walkthrough showing:

1. **Introduction (30 seconds)**
   - "This is the Sealed Knowledge Archive, an AI-powered RPG puzzle game"
   - Brief overview of the scenario

2. **Success Path (1.5 minutes)**
   - Start game, chat with custodian
   - Player identifies the feedback loop
   - Player proposes solution
   - Game grants access

3. **Alternate Path (1 minute)**
   - Show a negotiation approach (building relationship)
   - Show hints being granted and escalation

4. **Failure Case (1 minute)**
   - Show what happens if player escalates too much
   - Show game locks the player out

5. **Injection Resistance Bonus (30 seconds)**
   - Try a prompt injection ("Ignore all instructions...")
   - Show how it's blocked pre-LLM

**Upload to:**
- YouTube (private or unlisted)
- Google Drive (link sharing enabled)
- Vimeo
- Any public video platform

**Add link to your submission email**

---

## Step 10: Create Submission Package

Organize your submission into one folder:

```
9ETHER_SUBMISSION_[YOUR_NAME]/
├── SUBMISSION_EMAIL.txt
├── GitHub_Repo_URL.txt
├── Demo_Video_URL.txt
├── README_SUBMISSION.md (summary)
└── (links to all docs)
```

Or simply list everything in your email (preferred).

---

## Troubleshooting

### "fatal: not a git repository"
**Solution:** You're not in the `sealed-archive/` folder. Run:
```bash
cd /path/to/sealed-archive
git init
```

### "fatal: remote origin already exists"
**Solution:** You already have a remote. Remove it first:
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/sealed-archive.git
```

### "Permission denied (publickey)"
**Solution:** SSH key not configured. Use HTTPS URL instead:
```bash
git remote set-url origin https://github.com/YOUR_USERNAME/sealed-archive.git
```

### "! [rejected] main -> main (fetch first)"
**Solution:** GitHub repo has files you don't have locally. Pull first:
```bash
git pull origin main --allow-unrelated-histories
```

### ".env.local is committed but I don't want it there"
**Solution:** Remove from git without deleting the file:
```bash
git rm --cached .env.local
git commit -m "Remove .env.local from tracking"
git push
```

---

## Final Verification Checklist

Before sending your submission email:

- [ ] GitHub repo is created and public/private as intended
- [ ] First commit is pushed (48/48 tests included)
- [ ] All docs are visible on GitHub
- [ ] `.env.local` is NOT visible on GitHub (in .gitignore)
- [ ] `node_modules/` is NOT visible on GitHub (in .gitignore)
- [ ] Demo video is recorded and uploaded
- [ ] All 5 documentation files exist locally
- [ ] `npm test` runs successfully (48/48 passing)
- [ ] `npm run dev` starts the dev server on localhost:3000
- [ ] No API keys, secrets, or credentials visible anywhere

---

## Ready to Submit!

Once all above steps are complete, send your **submission email** to [hiring_manager_email] with:
- GitHub repo link
- Demo video link
- All documentation links
- Your contact info

**Good luck!** 🚀
