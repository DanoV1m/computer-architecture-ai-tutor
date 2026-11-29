# Engineering Agent Standard v1.0

## Scope and change control
- These instructions apply throughout this repository; read any more-specific AGENTS.md before editing its subtree. Follow explicit owner authorization and higher-priority instructions.
- Read README, relevant engineering docs, existing tests and CI before changing code. Identify the base commit, affected files, assumptions and risks; make the smallest justified change.
- Work only on an explicitly approved development branch. Never change the default or production branch, merge, enable auto-merge, release, deploy, publish, change access, connect services, or edit another repository without separate explicit owner approval.
- Before creating a branch, pushing or opening a PR, inspect workflow triggers, deployment configuration and known hosting integrations. If a connected host's branch/preview policy is unknown or an unintended deployment is possible, stop and report the blocker; do not alter deployment settings.
- Never commit credentials, private data, local configuration, or generated secrets. Use synthetic fixtures and least privilege. Do not run unreviewed scripts or weaken security or tests to obtain a passing result.
- Preserve existing licenses, attribution, documented limitations, and verified historical results. Do not invent performance measurements, hardware validation, academic credentials, or test outcomes.

## Quality gate
- Validate equations, units, assumptions, ranges, boundary conditions and numerical tolerances wherever applicable. Add focused regression tests for changed behavior; preserve backward compatibility unless approved.
- Run the relevant commands below and the repository's CI-equivalent checks. Distinguish passed, failed, skipped and not run; record actual commands and environment. Never claim success from inspection alone.
- Inspect the final diff for scope, secrets, unintended generated files, documentation accuracy and deployment risk. Use a draft PR for owner review, with base/head SHA, summary, validation evidence, known limitations and rollback instructions. Do not merge it.
- Do not treat this file as a security enforcement mechanism: branch rules, CI and deployment controls remain independent.

## Computer Architecture AI Tutor guidance
- Preserve and apply the existing .agents/AGENTS.md pedagogical audit instructions repository-wide, including edge-case analysis, source fidelity, pedagogical resilience and FMEA. For audit reports give a justified resilience score (0–10) and findings ordered by severity; disclose uncertainty instead of promising perfect accuracy.
- Educational MIPS and five-stage pipeline simulator, not a verified CPU emulator. Read README.md, docs/VALIDATION.md, src/lib/pipeline.ts and relevant knowledge/exercise sources. Verify register and instruction semantics, forwarding, RAW hazards, stalls, branch assumptions, cycle counts and CPI against explicit timing models. Use reproducible examples and boundary cases.
- Preserve course terminology and source provenance. Label unsupported syntax and model limitations; distinguish AI-generated explanations and heuristic offline grading from verified answers. Offer hints before full solutions where appropriate. Never fabricate correctness, academic evidence or exam content.
- Keep this repository private. Do not publish course materials, exam solutions, secrets or student data. Keep GEMINI_API_KEY and DATABASE_URL server-side; never place secrets in NEXT_PUBLIC variables. Preserve access checks, request bounds and fail-closed behavior; test unauthorized, malformed and excessive requests. Do not perform live database migrations or calls with production credentials.
- Use Node.js 22 for CI parity. Run `npm ci`, `npm run typecheck`, `npm run lint`; compile and test pipeline/access modules using the exact commands in .github/workflows/checks.yml. Distinguish local tests from external AI/database validation. Do not weaken tests or access controls to pass checks.
- Before branch writes/PRs confirm Vercel Ignored Build Step is set to Don't build anything (exit 0) or an equivalent approved policy. A canceled deployment record may still appear; never trigger a build, redeploy, promote, or alter Vercel settings without separate authorization.
