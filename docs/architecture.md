# Architecture and API

React / TypeScript / Vite client -> localhost Express API -> dependency-free qualification module. The original animated chat UI is retained; the earlier model-driven webhook path is replaced by deterministic validation and a no-op simulation. Gemini advice is optional and isolated from qualification. No persistent server-side state is used: the client submits its validated answer sequence again each time, and the server revalidates it. This is not a session-authentication or anti-tampering mechanism.

| Endpoint | Contract |
|---|---|
| GET /api/health | Reports demo mode and disabled delivery |
| POST /api/chat | `{"answers":[],"message":"Demo User"}` returns normalized answers, step, question |
| POST /api/confirm | Six valid answers plus `confirm: true`; returns simulated=true, delivered=false |
| POST /api/advice | No user data used; local advice by default, optional Gemini fixed prompt |

Invalid state returns 400; invalid answer returns 422. JSON bodies are limited to 12 KB; a process-wide 60-request-per-minute limit returns 429. Provider failures return a generic 502. Unknown API routes return 404. Request bodies and credentials are not intentionally logged. The server has no CRM endpoint or outbound webhook adapter. Prices are illustrative original prototype values, not a commercial offer.

## Future live delivery gate

Implement authenticated operator approval, server-side lead/session storage, consent and retention controls, destination allowlisting, idempotency, rate limits and integration tests before enabling any real delivery. Never allow AI output to authorize an external action.
