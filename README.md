# AI Deployment Assistant

**JAKEN STUDIO | Technology. Systems. Intelligence.**

AI-assisted lead qualification prototype, originally exported from Google AI Studio and refactored for a safe, local portfolio demonstration. Polish-language conversational UI, English documentation. The project was developed with substantial AI assistance; it is not a production CRM.

![Architecture](assets/architecture.svg)

## Features

- Six validated qualification steps (name, company, sector, package, example email, fictional phone).
- Server-authoritative validation of the supplied answer sequence, rather than counting messages.
- Explicit confirmation of a simulated handoff; no CRM or webhook transmission.
- Optional Gemini-generated general advice with a fixed non-personal prompt; local fallback when disabled.
- Responsive original chat interface with dark mode, reset, and progress indication; no persistent chat history.

## Local setup

Prerequisite: Node.js 22 (tested logic with v22.16.0) and npm. Dependency installation requires network access. There is no lockfile in the original export; pinning and verifying dependencies remains a release task.

```sh
npm install
npm test
npm run dev
```

Open `http://127.0.0.1:3000`. Use only fictional values: Demo User, Example Company, IT, Premium, demo@example.com, 000000000. Approve the simulation after step six. No real credentials are required.

Optional AI advice: copy `.env.example` to `.env`, set `ENABLE_AI_ADVICE=true`, a server-side `GEMINI_API_KEY` and a model name available to your account. The default is disabled. The model cannot invoke a webhook or change qualification state. Real provider behavior is not verified.

For production-build verification on a local workstation:

```sh
npm run lint
npm run build
npm start
```

The server binds to localhost. Do not expose it as a public service without a deployment security review. A shared per-process request limit is not production-grade abuse protection.

## Validation status

12/12 dependency-free qualification tests passed on Node v22.16.0. Four TS/TSX source files parsed without syntax diagnostics. Package installation was blocked by npm registry DNS access in the review environment; type checking, production build, HTTP and browser integration tests and live Gemini calls remain unverified. See [testing evidence](docs/testing.md).

## Documentation

- [Architecture and API](docs/architecture.md)
- [Testing evidence and follow-up](docs/testing.md)
- [Security policy](SECURITY.md)
- [Changes](CHANGELOG.md)
- [JAKEN STUDIO](https://github.com/jakub-iwaszkiewicz-it/jaken-studio)
