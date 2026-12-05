# Security Policy

## Scope

The application source code in this repository is licensed under the [MIT License](../LICENSE). Course exam PDFs and external study materials remain the property of their respective authors and are excluded from AI prompts by default (`ALLOW_EXTERNAL_EXAM_CONTEXT=false`).

## Security Controls

- **Fail-Closed Private Access (`src/proxy.ts`, `src/lib/access.ts`)**: Production deployments require `TUTOR_USERNAME` and a strong `TUTOR_PASSWORD` (≥16 characters), verified using SHA-256 `timingSafeEqual` comparison (`503` if unconfigured, `401` on invalid credentials).
- **HTTP Security Headers (`next.config.ts`)**: Disables `X-Powered-By` and enforces `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, and `Permissions-Policy`.
- **Bounded API Validation (`src/app/api/tutor/route.ts`)**: Enforces a 100 KB request body cap, strict allowlisted `action` values, bounded message histories (`≤ 40`), and line limits (`≤ 150` lines of assembly), with server-only `GEMINI_API_KEY`.
- **Offline Fallback**: Operates without external AI calls when `GEMINI_API_KEY` is unset.

## Reporting a Vulnerability

Please report security issues privately to the repository owner with reproduction steps and without committing credentials or `.env` files.
