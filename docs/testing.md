# Validation evidence - 2026-11-28

Environment: Node.js v22.16.0, npm 10.9.2, locally available TypeScript parser.

| Check | Result |
|---|---|
| `node --test tests/*.test.mjs` | PASS: 12 tests, 0 failures |
| TypeScript parser (`createSourceFile`, TS/TSX) | PASS: server.ts, vite.config.ts, src/App.tsx, src/main.tsx; zero parse diagnostics |
| npm registry access (`npm view express version --fetch-retries=0 --fetch-timeout=5000`) | BLOCKED: EAI_AGAIN registry.npmjs.org |
| Dependency installation and lockfile | Not completed |
| Full type checking / production build | Not verified |
| Express endpoint and browser integration | Not verified |
| Gemini integration | Not tested; disabled by default |
| Real webhook delivery | Intentionally removed |

The unit tests cover six-step progression, rejection of invalid answers and corrupted state, example-only email and phone, explicit confirmation, oversized input, normalization, and no-op delivery semantics. Parsing is not type checking. These results do not prove a working production build. Re-run the test suite after any change.

## Next checks on a network-enabled local workstation

Install dependencies, generate and review a lockfile, check dependency advisories, run lint/build, start the server, then exercise the complete six-step UI flow, invalid answers, reset, confirmation, API errors and optional advice. Verify no outbound requests in default mode. Test browser accessibility and responsive layout. Record actual commands, versions and outcomes.

## 2026-11-28 | Local macOS validation (supersedes earlier blocked checks)

Environment: Apple Silicon macOS workstation, Node.js 24.21.0, npm 11.19.0, Git 2.54.0, OpenJDK 27. Results supplied by the project owner from local terminal logs. The tested source baseline was `6948d55c86db64f73a55e6174407df7a5c38ac71` plus the exact dependency manifests included in this update.

- `npm ci --no-fund`: PASS.
- `npm test`: 12 passed, 0 failed, 0 skipped.
- `npm run lint`: PASS (TypeScript no-emit check).
- `npm run build`: PASS.
- Vite 6.4.6 and bundled Express server built. npm reported zero known vulnerabilities during clean installation.

Installation-script coverage warnings remain; no blanket approval was applied. A zero-finding npm audit is a point-in-time dependency check, not a comprehensive security assessment. Browser interaction, runtime HTTP integration, external services and production deployment remain unverified. Linux/Windows clean-install reproducibility has not been demonstrated by this macOS run.
