# Changelog

## [1.1.0] - 2026-12-05

### Security & Governance
- Hardened `next.config.ts` with `poweredByHeader: false`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, and `Permissions-Policy`.
- Updated `package.json` metadata (`computer-architecture-ai-tutor` v1.1.0), added `LICENSE` (MIT), `SECURITY.md`, and `CONTRIBUTING.md`.
- Enabled `.github/workflows/checks.yml` on `main` branch pushes in addition to pull requests.

### Documentation & UX
- Added dark-mode SVG architecture and MIPS 5-stage pipeline diagrams (`docs/assets/`).
- Upgraded `README.md` with status badges, styled navigation pills, module matrix, and verification details.

## [1.0.0] - Initial Release
- Next.js 16 + React 19 Computer Architecture AI Tutor with MIPS 5-stage pipeline simulator, hazard trainer, pseudo-ASM trainer, adaptive quiz, and Gemini AI + offline fallback.
