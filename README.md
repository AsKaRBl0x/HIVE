# HIVE

**Your local AI command center. Build a team, give it a mission, and keep the work organized.**

HIVE is a Windows desktop app for people who want a customizable AI workspace. Create named assistants, choose their roles, chat with them individually, and let a leader coordinate a mission across specialists.

**Status: public source preview.** This is not a production-ready release. A launch from a mounted cloud drive failed; the local browser dashboard was subsequently paired and opened successfully. Live provider sign-in and microphone recognition have not been verified end to end. The included policy documents are evaluation drafts, not finalized public-service terms.

## What you can do

- Create multiple teams from six templates: Personal Assistant, Game Development, Content Creation, Software Engineering, Business, and Custom Team.
- Rename assistants and edit their roles, instructions, memory, avatars, and spoken aliases.
- Chat with one assistant or give a mission to a leader that coordinates specialist responses.
- Select a supported ChatGPT connection or a separately installed local Ollama model.
- Use **AI connection → Link your stuff** to copy a prompt for ChatGPT, paste its JSON reply, preview and save a personal profile. Future AI requests can use your reviewed preferences and context. [How it works](docs/PROFILE-HANDOFF.md).
- Try optional local Windows voice commands, including "Hey, [assistant name]"; the microphone starts off.
- Pair a browser with an optional dashboard on the same computer.
- Attach text/code references and export conversations, reports, and workspace backups.
- Choose dark, light, or system appearance.

HIVE organizes AI-generated text and code. Its assistants do not run shell commands, browse websites, send messages, make purchases, or modify unrelated projects. Model responses still need human review.

## Run from source on Windows

Install Node.js 24 or later and npm, then open a terminal in this folder:

```powershell
npm install
npm start
```

The app starts disconnected. Configure a provider in Settings before requesting AI responses. Provider eligibility, available models, usage limits, and any upstream charges depend on your selected service. HIVE cannot verify or enforce an allowance-only setting. See [the technical notes](docs/TECHNICAL-NOTES.md) before connecting ChatGPT.

Voice uses installed Windows speech components. This source package includes the speech-helper source, rather than a precompiled executable. To build the helper on a compatible Windows installation:

```powershell
powershell -NoProfile -File scripts/build-voice.ps1
```

## Portable Windows build

Use the build script with an extracted Electron runtime matching the version in `package.json`:

```powershell
powershell -NoProfile -File scripts/build.ps1 -Runtime C:\path\to\electron-runtime -Destination C:\path\to\new-empty-output
```

Keep the complete output folder together. Extract a release archive fully before opening `HIVE.exe`; the executable needs its neighboring runtime files and `resources` folder.

Run the app from a local disk. A reported launch from a Google Drive drive mounted through RaiDrive failed to load the interface with `ERR_FAILED (-2)`. Moving the complete app to a local folder is the first troubleshooting step; that resolution has not yet been confirmed.

## Your data

Workspace history and settings stay in the Windows user's HIVE data folder. Chats, memory, attachments, and backup files are plaintext JSON. Credentials are stored separately through Windows-backed Electron secure storage and are excluded from workspace exports. Requests send the selected context to your chosen AI provider.

A personal profile is shared across teams in this local workspace when you enable it, subject to each agent's memory permission. It is included in backups. You can turn sharing off, replace it, or remove it from AI connection. Removing it does not erase earlier provider requests or backups. The updated privacy draft requires renewed acceptance when upgrading from the initial preview.

The browser dashboard is loopback-only and requires pairing. It is not a public website or a hosted account service. Teams share one Windows user's workspace; they are not separate security boundaries.

This source package excludes saved workspaces, credentials, prior test profiles, and identifying personal author information.

## Tests and limitations

```powershell
npm test
```

See [TEST-RESULTS.md](TEST-RESULTS.md) for the original verification record and [docs/TECHNICAL-NOTES.md](docs/TECHNICAL-NOTES.md) for detailed behavior. Automated fixtures do not establish that real account access, native GUI startup, or acoustic voice recognition work on every Windows installation.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Please include your Windows version, HIVE version, and reproduction steps when reporting a problem. Review logs and screenshots before sharing them publicly.

## License

HIVE source is licensed under the [MIT License](LICENSE). Electron, Chromium, selected models, and external services have their own licenses or terms.

## About the creator

I'm the creator of HIVE, a customizable AI workspace for organizing assistants, conversations, and projects.
