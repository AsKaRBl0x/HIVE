# Privacy Policy

Version: 2026-12-28-draft-2

DRAFT FOR PRIVATE EVALUATION — LEGAL REVIEW REQUIRED BEFORE PUBLIC DISTRIBUTION. These drafts describe this build. They do not guarantee compliance, eliminate liability, or replace advice from a qualified lawyer. Before distribution, identify the operator and contact details, eligible users and jurisdictions, and review applicable consumer, privacy and AI laws.

1. Operator and purpose
This is a private local build, not a hosted HIVE account service. No operator contact, jurisdiction, legal basis or retention requirement is invented here. Before public distribution, the responsible operator must provide accurate identity/contact details, applicable privacy information and a process for requests. The descriptions below reflect the actual implementation, not a blanket claim of GDPR or other legal compliance.

2. Data stored locally
HIVE saves agent names, avatars, instructions, memory, team configurations, chats, missions, reports, attachments, settings, notifications, onboarding progress and policy-version acceptance timestamps in the current Windows user's HIVE data directory. Workspace content and migration/restore safety backups are plaintext JSON. Protect your Windows account and device. HIVE has no analytics, advertising, telemetry, automatic cloud sync or background model download.

3. Credentials and identity
If you sign in with ChatGPT, HIVE receives basic account identity such as email and account subject, an issued client registration, granted scopes, OAuth tokens and expiry data. Tokens are held outside renderer storage in a separate encrypted file using Electron safeStorage backed by Windows secure storage. A random host identifier is persisted for that installation. Credentials are excluded from workspace exports. ChatGPT sign-in does not grant HIVE access to your existing ChatGPT conversations, ChatGPT memories or Ember Dot. Multiple registrations are retained separately in the credential vault but share this Windows user's local workspace.

4. Data sent to selected providers
ChatGPT requests send the selected agent's instructions and enabled memory, the recent conversation context or mission context, selected direct text attachments when permitted, and specialist outputs needed for review to OpenAI. Requests use store:false and streaming; this is not a promise that the provider has no operational or legally required retention. Provider terms and privacy practices apply. Ollama requests go only to a configured loopback HTTP address; the local model/service's own behavior is outside HIVE. Report text can contain information from supplied files. Agent permission switches restrict direct input inclusion; they are not an information-flow isolation system between collaborators in a shared mission.

5. Dashboard sessions
The optional dashboard is local-only and disabled by default. Its address is not a password. A one-use, short-lived code shown by the desktop app creates a browser session protected by an HttpOnly, SameSite=Strict cookie. The cookie expires, is revoked when the dashboard stops, and is not placed in a URL or browser localStorage. CSRF protection and strict Host/Origin checks guard management requests. HTTP is used only on 127.0.0.1; remote/TLS hosting is not implemented. Authenticated dashboard users can access the owner's workspace, so share pairing access only with someone allowed to see all its content. No remote multi-tenant service exists.

6. Voice and microphone
Voice is optional and available in the Windows desktop app. The microphone is off at every launch until you explicitly enable it. Installed local Windows speech recognition processes microphone audio in memory. HIVE does not save audio recordings and does not send microphone audio to an AI provider. Recognized requests become editable text drafts by default. If you explicitly enable auto-send, recognized text is sent through the normal agent chat path and saved as ordinary chat history. Misrecognition is possible. Hands-free mode keeps recognition active until disabled, with a visible indicator and a timed follow-up target. Local Windows text-to-speech can read responses aloud if enabled; recognition pauses during speech playback to reduce feedback. Windows permissions and installed language/voice engines determine availability. Stop-listening and stop-speaking controls remain available. No voice command can authorize external tools, spending, filesystem changes or policy acceptance.

7. Retention, export and deletion
Content persists until you clear it, remove it, restore a different backup or erase the local workspace. Removing a team or conversation removes its current local view; earlier automatic migration/restore safety backups or user exports may still contain that data. Use desktop Settings → Erase local workspace to delete the app's known local state, credentials and app-created safety backups after confirmation. Erasure does not securely overwrite SSD blocks, uninstall the app, delete external exports, or remove information retained by OpenAI, Ollama or another recipient. Remote revocation may fail and will be reported. You can export your workspace without credentials before erasing it. Windows account separation does not protect against a person with administrative/device access.

8. Rights and questions
Applicable privacy rights, contacts, retention periods, processing roles and cross-border disclosures must be determined for any actual public deployment. HIVE's local export/deletion controls are useful product features and not a representation that every legal request is automatically fulfilled. Review the selected provider's policies as well. If you do not accept these drafts, you can exit HIVE; existing local data is preserved.
