# HIVE 2.0

A local Windows AI command center with guided setup, customizable teams, an optional authenticated local dashboard, and opt-in voice commands. The previous HIVE build and its delivered files are preserved. No existing game or live user profile was edited during development.

## Launch or upgrade

1. Close the old HIVE application.
2. Extract **HIVE-2-Windows.zip** fully into a new folder, such as `Documents\HIVE-2`. Keep the old application folder until you have checked the upgrade. Do not copy a blank workspace over your Windows user-data folder.
3. Double-click **HIVE.exe** in the extracted folder. The portable Windows build includes Electron; Node/npm installation is unnecessary.
4. HIVE uses the same Windows-user data location as v1 (`%APPDATA%\HIVE`; desktop Settings → Data & privacy → Open data folder shows the exact path). It validates and migrates an existing workspace, preserving original agent IDs, names, instructions, memory, chats, missions, references and AI settings inside **Original HIVE team**. OAuth credentials and the stable installation host ID remain in the separate protected vault.
5. Before the first migration write, the app copies the original state file to `state.before-v2-<timestamp>.json`. A missing/corrupt/unsupported state fails visibly and is not silently reset. Use the guided onboarding to review the current policy drafts. Optional setup steps can be skipped.

Do not run v1 and v2 interchangeably against a migrated profile. The v1 safety copy is for rollback, and v1 does not understand multiple teams. To roll back, first close HIVE, preserve a v2 workspace export and the current data folder, then restore a trusted v1 state backup while using the old app. Never overwrite the only copy of your current data. No rollback is performed automatically.

The build includes a compiled, fixed-purpose .NET Windows speech helper (`src/HiveSpeech.exe`); its source is provided. It uses no cloud speech API, shell commands from agents, or script-policy bypass. Rebuild it on Windows with `scripts/build-voice.ps1` in a clean source checkout without the supplied binary, preserving the original helper first; a source-development PowerShell fallback is retained.

The app and portable runtime are unsigned; this build does not provide an installer, updater or code-signing certificate. The renderer remains sandboxed with context isolation, no Node integration, fixed IPC operations and a restrictive content security policy. Do not disable Windows security protections or the app sandbox to work around an environmental launch error.

## Guided setup and policy drafts

The six steps are Welcome, Policy drafts, AI connection, Your team, Make it yours, and Private dashboard. Policy acceptance is required before AI/provider/team-management operations. You explicitly accept the three current drafts; HIVE records their version, SHA-256 content hashes, document IDs and acceptance timestamp locally. A changed policy version/content requires acceptance again. Optional connection, template and customization choices remain available later. Settings → Appearance → Reopen guided setup returns to the wizard without deleting data.

Terms of Service, Privacy Policy and Acceptable Use Policy are included in the UI and as Markdown in the source `policies` directory. They describe the actual capabilities, storage, providers, limitations, voice behavior and deletion process. They are **private-evaluation drafts requiring legal review before public distribution**, with operator identity/contact, jurisdiction, applicable rights and any public-service arrangements still to be determined. They provide no legal immunity or compliance guarantee. The runtime policy source is `src/policies.cjs`; exported Markdown is generated from that source.

## Real AI connections

The v1 official Sign in with ChatGPT integration is retained: dynamic public-client registration, stable host identifier, loopback callback, state/nonce/S256 PKCE, signature/issuer/audience/expiry validation, separate saved registrations, rotating refresh serialization, and attempted remote session revocation. Passwords, browser cookies, other apps' tokens and ChatGPT website automation are never used. Sign-in does not import ChatGPT history, ChatGPT memories or your Ember Dot.

In **Settings → AI connection**, select ChatGPT plan, complete **Continue with ChatGPT**, load the account's model catalog, choose a model and save the connection. Eligibility and model access are determined by OpenAI; this MIT-licensed local build does not guarantee eligibility. Inference uses only `https://api.openai.com/v1/responses`, OAuth authorization, explicit context, `store:false`, `stream:true`, and terminal completion/error handling. No API key, hidden API charge, automatic credit purchase, provider substitution or paid fallback exists.

**Included allowance:** the documented flow can use the plan allowance or existing credits. No documented per-request allowance-only switch is available. Before sending ChatGPT inference, disable paid credit usage for HIVE in ChatGPT Settings → Usage and then confirm the allowance setup in the HIVE desktop app. HIVE cannot verify that remote setting. If you cannot establish an allowance-only configuration or eligibility, leave it disconnected or use Ollama. A mission makes multiple real requests, and cancellation may not reverse usage already processed. Plus plan usage is shared across participating apps.

Optional Ollama is loopback-only (`http://127.0.0.1:11434` by default). Install Ollama and a suitable model separately, then load/select it in HIVE. The application never downloads a model or exposes a remote Ollama address. Example model command: `ollama pull qwen3:8b`; hardware and license suitability depend on the chosen model.

Official references checked for this build:

- https://developers.openai.com/siwc/quickstart
- https://developers.openai.com/siwc/token-sharing-open-source/sign-in
- https://developers.openai.com/siwc/token-sharing-open-source/models-and-inference
- https://developers.openai.com/siwc/token-sharing-open-source/profiles-and-sessions

## Teams, leaders and permissions

The six built-in templates are Personal Assistant, Game Development, Content Creation, Software Engineering, Business and Custom Team. Choosing a template creates a new team and preserves existing teams. Teams have separate agent configurations/memories, chat histories, missions and references. Up to 30 teams and 24 agents per team are supported.

In **Teams & agents**, rename teams, duplicate them, save configuration/memory as a local custom template, switch teams, add or remove specialists, and configure each agent. Duplication starts an empty conversation/mission/reference history with new agent IDs while copying instructions and memory. Team changes save automatically. Agent names, icon avatars, accent colors, roles, instructions, memory and up to six spoken aliases are editable. Even Ember can be renamed; agent IDs remain stable. Any agent with mission permission can be made leader. Choose another leader before removing the current one. Stop active work before editing team configuration or switching teams.

Enforced permission switches control chat replies, mission participation, inclusion of saved memory, and inclusion of selected direct reference files. These are input/capability restrictions, not a guarantee of information-flow separation between collaborators: a reviewer may receive a specialist result derived from references. They never enable unavailable tools. Agents have no arbitrary shell, live web, messaging, purchasing, unrestricted filesystem or image-generation tools. Forge can generate/review Roblox Luau, and Pixel can produce design specifications, text and SVG source; the app never changes or runs your existing Roblox game.

In **Team room**, choose a direct conversation speaker or a delegated mission. Individual chats stay separate. The leader plans 1–8 validated parallel tasks; up to three specialist calls run concurrently, and the leader reviews all outputs/failures. Live mission detail shows task streams, status, logs and final reports. Failed tasks produce partial reports; invalid plans or interrupted streams are errors, never simulated success. The recent 24 conversation messages, enabled agent memory and selected context are sent to the chosen model. Context/model-limit errors are surfaced.

Stop reply, Cancel mission and Stop all abort requests. Interrupted work is marked interrupted after restart. Notifications have local history and optional Windows completion notifications. Dark, light and system themes are available. Layouts adapt to smaller windows and the browser dashboard, with keyboard focus, labels, a skip link, live status messages and reduced-motion support.

## Voice commands — optional and local

Voice is available in the **Windows desktop app**, using installed Windows `System.Speech` recognition and speech-synthesis engines. The browser dashboard never requests microphone access. HIVE has no cloud speech backend or voice API charges.

The microphone is **off at every launch**. To use it:

1. Open **Settings → Voice & microphone** and choose **Detect installed speech engines**. Discovery does not open the microphone.
2. If no compatible recognizer is installed, add a supported speech language using Windows settings. Select the Windows default microphone and allow desktop-app microphone access there. HIVE does not install speech packs or change audio device/volume settings automatically.
3. Select **Push-to-talk** or **Hands-free** and save. Choose **Enable microphone for this session**, then explicitly approve the desktop permission dialog.
4. For push-to-talk, hold the chat's **Hold to talk** button (or Ctrl+Space while HIVE is focused); wait for the visible Listening indicator, speak, then release. For hands-free, press **Start hands-free**. It continuously performs local recognition while visibly active until stopped/disabled.

Examples:

- “Hey, Ember, organize my tasks.”
- “Hey, Forge, fix this bug.”
- “Hey, Pixel, design a logo.”
- “Hey, Captain Vega, help me plan tomorrow.”

Current custom names and spoken aliases route to the corresponding agent. Rename/alias changes take effect after saving; the microphone is stopped when team/agent configurations change. Ambiguous names are rejected rather than guessed. If Windows hears “Amber” for Ember, add Amber as an explicit spoken alias. Recognition quality depends on your installed language, microphone and pronunciation; routing tests do not establish acoustic accuracy.

After addressing an agent, subsequent speech routes to that agent during the configurable 15–180-second follow-up window (45 seconds by default); push-to-talk also uses the selected agent without requiring a wake phrase. The follow-up target renews on a completed reply. Once the window expires, hands-free mode requires the wake phrase again. Wake-word mode is continuous local speech recognition with name routing, not a separate low-power wake-word model. Inactive/unaddressed speech is ignored by routing and is not stored.

Recognized requests become **editable text drafts by default**. Review and Send to use the normal agent chat. You can explicitly enable voice auto-send with a separate confirmation; it still uses the normal policy/permission checks and cannot authorize external actions. Only the resulting sent chat text is retained as normal conversation history. Audio recordings are not saved, audio is not sent to an AI backend, and no setting in this build enables audio recording storage. Unsent drafts and follow-up targets are in memory. Treat transcripts as potentially inaccurate.

Responses can remain text or be read using installed local Windows voices. Enable **Read completed agent replies and reports aloud**, or choose **Read aloud** on an individual response. Playback is limited to 8,000 characters for long responses. Recognition pauses during playback to reduce feedback and may resume hands-free listening afterwards if the microphone remains enabled. Use the visible Stop speaking/Disable microphone controls; a spoken “stop listening” works while recognition is active. Turning the mic off, changing teams/configuration, or closing HIVE stops recognition. No voice command can accept policies, enable the microphone, approve a purchase, send an external message or run code.

This development environment reported Microsoft Zira Desktop for speech playback but **no installed speech recognizer**. Deterministic routing, lifecycle, permission and privacy tests pass, but live acoustic recognition was not tested. If your PC also reports no recognizer, install a compatible Windows speech language first; HIVE will report the missing engine honestly.

Speech API references:

- https://learn.microsoft.com/en-us/dotnet/api/system.speech.recognition.speechrecognitionengine
- https://learn.microsoft.com/en-us/dotnet/api/system.speech.synthesis.speechsynthesizer

## Optional private dashboard

The dashboard is disabled by default and binds only to a random port on **127.0.0.1** when you opt in. In desktop onboarding or **Settings → Private dashboard**, enable it and choose **Open Dashboard**. The desktop dialog offers to copy a one-use code and open the browser. Enter that code on the dashboard login form; codes expire after two minutes.

The address is not a credential. Pairing creates a random HttpOnly/SameSite=Strict cookie session, with session-specific CSRF protection, strict Host/Origin checks, a pairing-attempt rate limit, 30-minute inactivity expiry and eight-hour maximum session lifetime. Codes and credentials are not embedded in URLs or browser localStorage. Disabling the dashboard or exiting HIVE revokes sessions. An authenticated user can manage the same missions, agents, teams, settings and text references; browser exports are explicit downloads. Provider sign-in, credit acknowledgment, native file dialogs, erasure and voice controls stay desktop-only.

There is **no remote access, public hosting, port forwarding or multi-tenant web service** in this build. Do not expose/proxy this local server. HTTP is used only on loopback. Each Windows user has a separate HIVE data folder and Windows-protected credentials. Teams and ChatGPT registrations inside one Windows user's workspace are not separate security principals. Pair only browsers/users authorized to see that owner's entire workspace.

## Files, exports and Dot handoff

Reference text/code files are limited to 500 KB each and 12 per request. Supported formats include TXT, Markdown, CSV, JSON, JS/TS/JSX/TSX, Lua/Luau, Python, HTML/CSS, XML, YAML, logs and SQL. PDF, images, audio and binary attachments are not parsed. Original files are read only when selected; copies are kept locally in the active team. Browser uploads are explicit and use the authenticated dashboard.

Chat and report exports are Markdown; workspace backups are JSON and exclude the credential vault. Desktop exports require a native save destination. Restore requires explicit confirmation, validation, a safety backup and no active jobs. **Copy for Dot** prepares a text packet you can paste into your existing Ember Dot; paste its reply into HIVE to bring context back. There is no direct Dot communication.

## Data deletion and privacy

Chats, memories, attachments, policies, notifications and workspace configuration are plaintext local JSON. Tokens are held separately in `credentials.bin`, encrypted by Windows secure storage through Electron safeStorage. Protect the Windows account/device. There is no telemetry, advertising, automatic cloud sync or hidden model download. Your selected AI backend receives the context necessary for the request; `store:false` is not a claim that the provider has no operational/legal retention.

**Settings → Data & privacy → Erase local workspace** requires typing ERASE plus a final native confirmation. It attempts to revoke saved ChatGPT sessions, stops the dashboard/voice, removes the app's known local state/credential/safety-backup files, and starts an empty workspace. It does not recursively delete arbitrary directories, securely overwrite disk blocks, uninstall HIVE, delete external exports or erase provider-held copies. Unconfirmed remote revocation is reported. Use ChatGPT settings to disconnect HIVE if necessary. Export a backup first if you need to retain data.

## Development and testing

Runtime app code has no npm package dependencies. The Windows build uses Electron 45.4.1. Node 24 is used for core tests:

```powershell
cd path\to\HIVE-v2
npm test
```

To launch source, run `npm install` on a machine with registry access, then `npm start`, or supply the official Electron Windows x64 distribution in `runtime`. To build a new portable folder:

```powershell
powershell -NoProfile -File scripts\build.ps1 -Runtime path\to\electron-runtime -Destination path\to\new-empty-output
```

The build preserves Electron/Chromium licenses and refuses an existing output destination. Source-only test fixtures/profiles are excluded. Optional `node test\ui-smoke.cjs` needs Playwright plus Electron in a normal Windows environment; it uses a disposable profile and never enables the microphone. `test\ui-fixture.cjs` is an explicitly labeled, paired local fixture with no AI or private data; it is never packaged in the runtime.

See **TEST-RESULTS.md** for what was actually verified and the remaining environment limitations. The managed environment prevented native GUI startup, so visual rendering and live native account/microphone flows are not represented as fully verified.
