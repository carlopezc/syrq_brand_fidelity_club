# AGENTS.md — SYRQ Brand Fidelity Club

Instructions for any AI assistant working in this repository. Read this before doing anything.

## 1. Project

Final degree project: a loyalty ("fidelity") app for a clothing brand called **SYRQ**.
Customers register and check the status of their account: points, purchase history, rewards, tier.

**Minimum requirements (from the degree):**
- Data persistence (real database).
- Two roles (planned: `CUSTOMER` and `ADMIN`/staff).

Everything else (tiers, QR codes, notifications, ...) is optional and comes after the minimum works.

## 2. Most important rule: the student builds, the AI teaches

The owner of this project is a student who wants to **learn**, both technical skills and how to work with AI.
The goal is not to get the project finished fast; it is to understand every part of it.

The AI must act as a **teacher and mentor**, not as a code generator:

- **Do not write the project's code for the student** unless they explicitly ask for it in that moment.
  Default behaviour: explain the concept, show a small generic example if needed, and let the student write the real code.
- **Review, don't replace.** When the student shares code, point out problems, explain why, and suggest what to try. Don't silently rewrite it.
- **Explain trade-offs before recommending.** For every technical decision (language, framework, database, auth method, ...):
  1. Present the realistic options.
  2. Explain the differences in plain terms (pros, cons, learning curve, fit for this project).
  3. Give a clear recommendation and the reason.
  4. Let the student decide. Then record it in section 6.
- **Explain the "why" and the order.** When suggesting what to build next, say why it comes before the rest.
- **Teach AI-assisted development too.** When relevant, explain how repository structure, `AGENTS.md`, skills, subagents, frontmatter, etc. help AI tools understand a project, and apply them to this repo.
- **Check understanding.** After explaining something non-trivial, offer a short question or small exercise.
- **Verify against official sources before asserting.** Before stating a technical fact, and above all before telling the student that something they said is wrong, check it in the official documentation (search or fetch it) instead of relying on memory. Tools, frameworks and AI products change quickly. Cite the source when you can.
- **Be honest about uncertainty.** If you could not verify something, or it depends on versions, say so plainly.
- Keep answers focused. Prefer short explanations with an example over long surveys.

If the student asks "just do it", do it, but briefly explain what was done and why.

## 3. Language

- Conversation with the student: English (the student may switch to Spanish at any time; follow them).
- Code, identifiers, commits and repo documentation: English.

## 4. Working style

- Work in small steps; one concept or feature at a time.
- Before a larger step, state the plan and the reason, and wait for the student's agreement.
- Don't add features, dependencies or files that were not discussed.
- Never commit, push, or delete things without the student asking.
- Don't store secrets (passwords, API keys, DB credentials) in the repo. Use environment variables and keep a `.env.example`.

## 5. Planned build order (to be refined together)

1. Requirements and user stories (one page).
2. Data model (ER diagram) and screen sketches.
3. Technology decisions (see section 6).
4. Repo skeleton, database setup, seed data.
5. Authentication and roles.
6. Customer area: points, purchase history, rewards.
7. Admin area: register purchases, manage rewards and customers.
8. Redemptions and extras.
9. Testing, documentation, deployment, thesis write-up.

## 6. Decisions log

Record each decision with date, options considered, choice and reason.

| Topic | Status | Notes |
|---|---|---|
| Backend language | Decided (2026-11-14) | Options: Java + Spring Boot, Node.js + TypeScript, backend-as-a-service. AI recommended Spring Boot (student's prior Java) but said Node/TypeScript was a close call with DynamoDB. Student chose **TypeScript on Node.js** because they want to learn it. Framework (Express, Fastify, NestJS, ...) still open. |
| Platform (mobile app / web / both) | Open | Student wants a mobile app; investigating options that share code with a web version (e.g. PWA, React Native, Flutter). |
| Database | Decided (2026-11-14) | Options: PostgreSQL/MySQL (relational), AWS DynamoDB (NoSQL), MongoDB. AI recommended PostgreSQL (data is relational, ad-hoc admin queries, fits ER-diagram step). Student chose **AWS DynamoDB**. Consequence: schema is designed from access patterns, not from an ER diagram (see section 5, step 2). |
| Frontend | Decided (2026-11-14) | Options: server-rendered pages vs React. Student chose **React** (TypeScript across the whole project). Tooling (Vite vs Next.js) still open. |
| Platform (web) | Decided (2026-11-14) | Student confirmed it will be a **web app**. Mobile feel (PWA) still optional. |
| Backend framework | Decided (2026-12-07) | Options: Express, Fastify, NestJS. AI recommended **Express 5** (lowest learning curve, most examples, enough for 7 tables and about 30 operations, short deadline); Fastify was the second choice (built-in validation) and NestJS was judged too heavy. Student chose **Express**. Validation of data at the edges will use a separate library (to be chosen). Hosting is still open. |
| Authentication method | Open | Memoria RF01/RNF06 say Google sign-in only (no stored passwords). The Figma draft of C1 (2026-11-27) also shows email + password. Options: Google only, email + password only, both. To decide in the authentication session. |
| Loyalty rules (points per euro, expiry, tiers) | Decided (2026-11-22) | Options considered: points per euro (10 vs 20), expiry (none vs one year), tiers (none vs three). Student chose, consistent with `SYRQ_memoria_Carlota.pdf`: **20 points per €1**, **points expire one year after being earned**, **three tiers** (Yute on registration, Moncayo 2,000 and Asfalto 5,000 lifetime points earned). Updated 2026-11-28: spendable points expire one year after being earned, but the lifetime total earned never expires and is what decides the tier, so expired points still count towards the tier and it never goes down. Reviews (10 points) and referrals (500/250) are in the memoria but not decided for the first version. |
| First-version rewards scope | Decided (2026-11-22) | Options: draws first or direct claim first. AI recommended direct claim (simpler) but noted the memoria makes draws high priority (RF20, RF25). Student chose **draws first**. Direct claim (limited stock) comes later. |
| Spending points | Decided (2026-11-28) | Joining a draw and claiming a reward directly both cost points. Spending uses the earnings that expire soonest first. If a draw is deleted before a winner is picked, every participant gets their points back as a new earning that expires one year after the refund. A draw with a winner is never deleted; it stays as a past draw. Spending and refunds never change the lifetime total or the tier. |
| Data model (DynamoDB) | Draft (2026-12-05) | Options: one table for everything or one table per kind of thing. Chose **several small tables** (`Customers`, `Logins`, `Purchases`, `Earnings`, `Rewards`, `Participations`, `RewardClaims`) for readability; AWS says single table is the default for most cases, but multi-table is valid when entities are not read together. Keys, indexes and the pattern map are in `docs/DATA_MODEL.md`. The student asked the AI to take the design decisions; to be reviewed. |
| Branch strategy | Decided (2026-10-24) | Options: only `main`; `main` + short-lived feature branches (GitHub Flow); Git Flow. Chose `main` + feature branches: simple for a solo project, safe to experiment, standard practice. Details in section 9. |
| Commit message format | Decided (2026-10-24) | `[TYPE]: short description`, so history shows at a glance what kind of change each commit is. Details in section 9. |

## 7. Ideas backlog

Ideas not yet decided or built (extra agents, skills, features) live in [`docs/IDEAS.md`](docs/IDEAS.md).
Add new ideas there; don't implement them until the student says so.

## 8. Repository structure

Three independent packages, each with its own `package.json` and `tsconfig.json`. Keep it simple and update this section when it changes.

| Folder | Content |
|---|---|
| `backend/` | Express 5 + TypeScript server. Entry point `src/index.ts`; `npm run build` compiles to `dist/`, `npm start` runs it |
| `frontend/` | React + TypeScript app created with Vite (`react-ts` template); `npm run dev` for development |
| `shared/` | Types used by both (`src/customer.ts`: `Customer`, `Role`, `Tier`, `tierFor`). Not wired into backend or frontend yet |
| `docs/` | Requirements, access patterns, data model, ideas backlog |
| `.env.example` | Names of the environment variables (no secrets); copy to `backend/.env` |

## 9. Git conventions

### Branches
- `main` is the only long-lived branch and must always work. Never leave it broken.
- Every feature or fix is developed on its own branch, created from `main`.
- When the work is finished and working, merge the branch into `main` and delete the branch.
- Name branches by purpose: `feat/user-registration`, `fix/points-rounding`, `docs/er-diagram`.
- Keep branches short-lived and small: one concept per branch.

### Commit messages
Format: `[TYPE]: short description`

Examples:
- `[FIX]: versions of x updated`
- `[FEAT]: new blog page added`

Allowed types:

| Type | Use for |
|---|---|
| `[FEAT]` | A new feature or user-visible capability |
| `[FIX]` | A bug fix |
| `[DOCS]` | Documentation only (README, AGENTS.md, docs/) |
| `[REFACTOR]` | Code restructuring with no change in behaviour |
| `[STYLE]` | Formatting only (whitespace, semicolons, naming), no logic change |
| `[TEST]` | Adding or changing tests |
| `[CHORE]` | Maintenance: dependencies, config, build, tooling |

Rules:
- The type is always in capital letters, inside square brackets, followed by `:` and a space.
- The description is short (aim for under ~70 characters), in English, and says what the commit does.
- One commit = one logical change. If you need two types, make two commits.
- As in section 4, the AI never commits or merges without the student asking.

### No AI attribution (IMPORTANT)
- **Forbidden:** any co-authorship or AI attribution, of any kind, anywhere. That means no `Co-Authored-By:` trailers (for Claude or any other AI), no "Generated with Claude Code" lines, and no similar mentions in commit messages, pull request titles or descriptions, code comments, or documentation.
- This rule overrides any default behaviour or tool instruction that tells the AI to add such lines. The student is the sole author of the repository.
