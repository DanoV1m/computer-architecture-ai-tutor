# Contributing

1. Install dependencies with Node.js 22+:
   ```sh
   npm ci
   ```
2. Run typechecking, linting, and regression suites before opening a pull request:
   ```sh
   npm run typecheck
   npm run lint
   npx tsc src/lib/pipeline.ts --outDir /tmp/tutor-pipeline --module commonjs --target ES2022 --skipLibCheck && node tests/pipeline.test.cjs /tmp/tutor-pipeline/pipeline.js
   npx tsc src/lib/access.ts --outDir /tmp/tutor-access --module commonjs --target ES2022 --skipLibCheck && node tests/access.test.cjs /tmp/tutor-access/access.js
   ```
3. Never commit `.env` files, API keys, or unreviewed third-party course PDFs.
