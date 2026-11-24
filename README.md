# Computer Architecture AI Tutor

An educational Next.js application for MIPS instructions, five-stage pipelines, hazards, forwarding, CPI, practice questions and AI-assisted explanations.

## Local development

Install Node.js 22, then run:

```sh
npm ci
npm run dev
```

Configure GEMINI_API_KEY on the server only if AI explanations are needed. Never use a NEXT_PUBLIC variable for a secret. DATABASE_URL is needed for database-backed functionality.

## Architecture

- `src/lib/pipeline.ts`: instructional pipeline model and parsing
- `src/lib/knowledge.ts`: learning material
- `src/app/api/tutor/route.ts`: AI and offline tutoring
- `src/db`: PostgreSQL / Drizzle schema

## Validation and limitations

The simulator is an instructional timing model, not a verified MIPS CPU emulator. Branch outcomes, exact forwarding timing and unsupported syntax require further validation. Offline grading is heuristic, not proof of answer correctness. Keep the repository private until rights to course materials and deployment security are reviewed.

Run npm run typecheck and npm run lint before release. No public deployment is authorized by this change.
