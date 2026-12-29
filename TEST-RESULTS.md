# HIVE 2.0 verification

## HIVE 2.1 profile handoff — 29 December 2026

The updated source passed **50 automated tests**, including nine new profile tests and two chat-rendering regression tests. The new checks cover validation of JSON/code-fenced and Unicode replies, rejected malformed/oversized/unsupported data, read-only previews, explicit review before save, stale-preview invalidation, cancel/remove/toggle behavior, authenticated dashboard assets and operations, workspace backup/reload validation, preservation of existing memory/history, cross-team context, and per-agent memory permissions.

The UI-control tests use event/element adapters and the dashboard tests use real loopback HTTP. They do not establish native browser rendering, clipboard access, or the behavior of ChatGPT when producing a summary. An isolated headless browser check could not establish a connection in this managed environment; no sandbox-disabled workaround was used. No live AI request, real personal profile, credential, or microphone input was used by the tests.

The original verification record follows.

28 December 2026. Node 24.21.0; Windows x64; Electron 45.4.1 runtime.

The automated suite currently contains **39 tests**. The final execution record is included in `test-results.txt` alongside this file in the source delivery.

| Area | Verification |
|---|---|
| v1 upgrade | Existing content/IDs/model settings preserved, migration idempotent, original state copied before migration, protected credentials kept separate |
| Policies/onboarding | Explicit acceptance, current version and content hashes, timestamps, mutation gate, optional-step skips and reopening |
| Teams | All six templates, isolated histories, empty-history duplication, saved memory/config templates, switching guard during active work |
| Agents | Renaming, configurable leader actually used for planning/review, chat/mission/direct-memory/direct-reference permissions |
| Dashboard | Real loopback HTTP server, unauthenticated denial, one-use codes, rate limit, Host/Origin/CSRF checks, expiring sessions, logout, separate-workspace session rejection, desktop-operation denial |
| AI integration | OAuth PKCE/state/listener and ID-token checks with test signing keys; public Responses URL/stream/store contract; serialized refresh; allowance acknowledgment; late errors and incomplete streams |
| Missions/chats | Parallel specialists, cancellation, partial failure, shared history, selected references, agent memory and interrupted work |
| Desktop IPC/data | Trusted frame, policy gate, native-dialog write boundaries via adapter fixture, reference validation, backup credential exclusion, voice-off/cancelled-consent checks; typed and native-confirmed erasure restricted to app files, with an unrelated-file sentinel preserved |
| Voice routing | All requested example phrases, custom/multiword names and aliases, ambiguity, renamed-agent behavior, current permissions, follow-up expiry and selected-agent PTT |
| Voice lifecycle | No microphone process before explicit enable, drafts by default, low-confidence/stale input ignored, stop kills worker, local TTS pauses recognition, safe settings |
| UI source | Fixed references, root IDs, restrictive CSP, no eval/dynamic-code evaluation, syntax checks |

Core/provider/voice lifecycle tests use explicit fixtures. They do not consume account allowance, open the real microphone, accept policies in a live user profile, or claim that a real AI/model or real acoustic recognition was used. Dashboard authentication tests use actual local HTTP requests. Desktop dialog tests use an Electron adapter and cannot prove native dialog rendering.

The compiled fixed-purpose .NET speech helper was built and its actual info command was executed successfully. Windows speech discovery was executed without microphone access: it returned **Microsoft Zira Desktop (en-US)** and **zero installed recognizers**. Live recognition therefore requires a compatible installed speech engine and was not tested. The microphone was never enabled during development tests; no audio recording was created.

The optional native Playwright smoke test was attempted with sandboxing left enabled and a fresh disposable profile. The managed Windows environment rejected Electron startup (`Process failed to launch`; earlier investigation identified its AppContainer/installation-directory restriction). The application does not ship a sandbox-disabled workaround. Native visual rendering, real Windows dialogs/notifications/clipboard, live OAuth consent, real ChatGPT/Ollama generation and live microphone recognition remain unverified here. Test results are not a guarantee of behavior on every Windows configuration.

The portable build is assembled from the cached Electron Windows runtime. The package is checked to contain the current source/assets, to exclude test profiles, state files, credentials and fixture backends, and to retain runtime license files. The v1 application/deliveries and a separate pre-voice progress checkpoint remain intact.
