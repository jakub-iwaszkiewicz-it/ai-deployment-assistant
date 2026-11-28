# Security and privacy

This is a localhost-only demonstration. No real webhook or CRM delivery exists in the current build. Use fictional data only; example email and phone restrictions do not prevent personal data being entered in free-text fields. The server does not persist chat history or intentionally log input or credentials. Browser state is in memory; reset clears the active conversation. Existing browser storage from earlier versions is not migrated or erased by this build.

The optional Gemini advice route sends only a fixed general prompt. It is disabled by default and must be enabled with server-side configuration. Do not commit `.env` or secrets. Provider responses are displayed as text and cannot control workflow actions. The shared process rate limit and localhost binding are demonstration safeguards, not production authentication or authorization.

No full dependency, network, browser or production security audit has been completed. Report issues privately; do not post credentials or private logs publicly.
