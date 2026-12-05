<div align="center">

<img src="docs/assets/banner.svg" alt="Computer Architecture AI Tutor — MIPS Pipeline & AI Learning Platform" width="960">

# Computer Architecture AI Tutor

**Interactive MIPS 5-Stage Pipeline Simulator, Hazard & Pseudo-Instruction Trainers, Adaptive Quizzes, and Bilingual AI/Offline Tutoring.**

[![TypeScript checks](https://github.com/DanoV1m/computer-architecture-ai-tutor/actions/workflows/checks.yml/badge.svg?style=flat-square)](https://github.com/DanoV1m/computer-architecture-ai-tutor/actions/workflows/checks.yml)
![Next.js](https://img.shields.io/badge/Next.js-16.2-000000?style=flat-square&logo=nextdotjs)
![React](https://img.shields.io/badge/React-19.2-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=flat-square)](LICENSE)

<br>

[![Modules](https://img.shields.io/badge/Learning_Modules-3B82F6?style=for-the-badge)](#learning-modules)
[![Quick Start](https://img.shields.io/badge/Quick_Start-1E293B?style=for-the-badge)](#local-development)
[![Pipeline Model](https://img.shields.io/badge/Pipeline_Model-1E293B?style=for-the-badge)](#architecture--pipeline-model)
[![Verification](https://img.shields.io/badge/Verification-1E293B?style=for-the-badge)](#verification--testing)
[![Security](https://img.shields.io/badge/Security-1E293B?style=for-the-badge)](SECURITY.md)

</div>

---

## Learning Modules

| Route | Module | Engineering Scope |
| :--- | :--- | :--- |
| `/simulator` | **Pipeline Simulator** | Step-by-step MIPS 5-stage (`IF` / `ID` / `EX` / `MEM` / `WB`) timing table, ASCII datapath, forwarding toggle, stall/CPI calculation. |
| `/hazard-trainer` | **Hazard Trainer** | Interactive drills on RAW data hazards, load-use stalls, overwritten writers, and `$zero`/`$0` alias handling. |
| `/pseudo-trainer` | **Pseudo-ASM Trainer** | Translate MIPS pseudo-instructions (`li`, `la`, `blt`, `bgt`, `move`) into native base instructions. |
| `/quiz` | **Adaptive Quiz & Exam** | Topic-targeted practice questions with Gemini AI grading or deterministic offline keyword fallback. |
| `/tutor` | **AI & Offline Tutor** | Bilingual Hebrew/English explanations covering intuition, hardware signals, cycle tables, and datapaths. |
| `/topics` | **MIPS Handbook** | Structured reference for instruction formats (`R`/`I`/`J`), registers, CPI, and Amdahl's Law. |

---

## Architecture & Pipeline Model

<div align="center">

<img src="docs/assets/pipeline-architecture.svg" alt="MIPS 5-Stage Pipeline, Forwarding Paths and Hazard Detection" width="940">

<br>

<img src="docs/assets/system-architecture.svg" alt="Next.js Application Architecture and Security Boundary" width="940">

</div>

> **Instructional Scope**: `src/lib/pipeline.ts` implements an instructional timing model (not a full cycle-accurate MIPS CPU emulator). Branch outcomes use an assumed-branch model, and offline grading uses heuristic keyword matching. See [`docs/VALIDATION.md`](docs/VALIDATION.md) for full semantics.

---

## Local Development

Install **Node.js 22+**, configure environment variables, and launch the development server:

```sh
npm ci
cp .env.example .env.local
npm run dev
```

- **AI Tutoring**: Set `GEMINI_API_KEY` in `.env.local` (server-only; never expose via `NEXT_PUBLIC_*`). When omitted, `/api/tutor` falls back to offline tutoring and heuristic grading.
- **Database**: Set `DATABASE_URL` for PostgreSQL + Drizzle ORM session/quiz persistence (`/api/health` probes connectivity).
- **Private Access**: In production (`NODE_ENV=production`), `src/proxy.ts` fails closed (`503`) unless `TUTOR_USERNAME` and a ≥16-character `TUTOR_PASSWORD` are configured.

---

## Verification & Testing

Run TypeScript typechecking, ESLint, and the compiled regression suites:

```sh
npm run typecheck
npm run lint
```

```sh
npx tsc src/lib/pipeline.ts --outDir /tmp/tutor-pipeline --module commonjs --target ES2022 --skipLibCheck
node tests/pipeline.test.cjs /tmp/tutor-pipeline/pipeline.js

npx tsc src/lib/access.ts --outDir /tmp/tutor-access --module commonjs --target ES2022 --skipLibCheck
node tests/access.test.cjs /tmp/tutor-access/access.js
```

- **Pipeline & Parser Suite (`tests/pipeline.test.cjs`)**: 11 regression cases covering independent instructions, forwarding vs. no-forwarding stalls, load-use hazards, `$0`/`$zero` writes, overwritten writers, and malformed syntax rejection.
- **Access Control Suite (`tests/access.test.cjs`)**: 6 checks covering fail-closed production defaults (`503`), short-password rejection, and SHA-256 `timingSafeEqual` Basic Auth (`200` / `401`).

---

## Repository Structure

```text
computer-architecture-ai-tutor/
├── src/
│   ├── app/                 # Next.js 16 App Router pages & /api/tutor, /api/health
│   ├── components/          # Navbar, HazardMasterclass, MIPSHandbook
│   ├── db/                  # Drizzle ORM PostgreSQL schema & connection pool
│   ├── lib/                 # pipeline.ts, knowledge.ts, tutor.ts, access.ts, exercises
│   └── proxy.ts             # Production Basic Auth boundary
├── tests/                   # pipeline.test.cjs & access.test.cjs regression suites
├── docs/                    # VALIDATION.md & dark-mode SVG architecture diagrams
├── resources/               # Optional local past-exam reference PDFs (excluded from AI by default)
├── .github/workflows/       # CI pipeline (typecheck, lint, pipeline & access tests)
├── next.config.ts           # Hardened HTTP security headers
├── SECURITY.md              # Security controls & exam-context opt-in policy
├── CONTRIBUTING.md          # Developer setup & test guidelines
├── CHANGELOG.md             # Release history
└── LICENSE                  # MIT License (application code)
```

---

<div align="center">
<sub>Application source code licensed under <a href="LICENSE">MIT</a> · Built by <strong>Idan Vimenetz</strong> — B.Sc. Student in Electrical &amp; Electronics Engineering</sub>
</div>
