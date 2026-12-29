const {createHash}=require('node:crypto');
const version='2026-12-29-draft-3';
const review='DRAFT FOR PRIVATE EVALUATION — LEGAL REVIEW REQUIRED BEFORE PUBLIC DISTRIBUTION. These drafts describe this build. They do not guarantee compliance, eliminate liability, or replace advice from a qualified lawyer. Before distribution, identify the operator and contact details, eligible users and jurisdictions, and review applicable consumer, privacy and AI laws.';
const docs=[
 {id:'terms',title:'Terms of Service',text:`${review}

1. What HIVE provides
HIVE is a local Windows application that coordinates configured AI role contexts, conversations and missions. It generates text and code through an explicitly selected backend. It is not a human team or a guarantee of correct work. It does not execute generated code, access live websites, send messages, buy products, or modify unrelated files. No such tools are connected in this build. Configured permissions can restrict available chat, mission, memory and direct-attachment inputs; they do not enable unavailable operating-system actions.

2. Your choices and responsibilities
Use an account and data you are authorized to use. Review AI outputs before acting on them, running generated code, publishing content or making consequential decisions. You are responsible for your files, backups, prompts and downstream use. AI can hallucinate, omit important facts, produce insecure code or misunderstand a request. Seek qualified advice for legal, medical, financial or other consequential matters.

3. AI services and usage
ChatGPT sign-in and plan access are provided by OpenAI and remain subject to its eligibility, permissions and usage limits. HIVE uses the documented OAuth and public Responses API flow. It has no API-key billing or automatic provider fallback and cannot purchase credits. The upstream flow can use existing credits if enabled. Before ChatGPT inference you must confirm you disabled paid credit use for HIVE in ChatGPT settings. HIVE cannot verify or enforce that remote setting. A mission makes several requests; cancellation may not reverse usage already processed. Ollama and its models are installed and selected separately by you and may have their own licenses and resource requirements.

4. Files, permissions and approvals
HIVE stores data in its own local user-data folder. Text/code attachments are copied only when selected or uploaded. Report and backup exports require an explicit user export action; desktop destinations are chosen in native save dialogs and browser exports use downloads. Imported backups replace workspace content only after explicit confirmation and a local safety backup. The optional dashboard cannot invoke desktop-only sign-in, file-dialog, credential, or deletion operations. Agents cannot authorize their own sensitive actions.

5. Local workspaces and optional dashboard
Each Windows user has a separate HIVE data folder and Windows-protected credentials. Teams within that user's workspace are configurations and histories, not separate security principals. ChatGPT registrations are connections within this local workspace; switching registrations does not create another user or hide that workspace's existing data. The optional web dashboard binds only to 127.0.0.1 and requires desktop pairing plus an authenticated browser session. Remote access and public hosting are not supported. Do not expose or proxy this port to another network.

6. Ownership, availability and limitations
You retain rights you hold in your own input. Third-party rights and model licenses still apply. AI output may resemble other material; HIVE does not promise originality, accuracy, availability or suitability. The application source is licensed under MIT. This draft does not override non-waivable legal rights or purport to provide a jurisdiction-specific liability waiver. Operator identity, support arrangements and legally appropriate liability language require review before public distribution.

7. Ending use and changes
You can disconnect a ChatGPT registration, stop using the app, or erase this local workspace from desktop Settings. Remote revocation is attempted on sign-out; if not confirmed, disconnect HIVE in ChatGPT settings. Exported backups and third-party copies are not erased by local deletion. Policy updates require renewed explicit acceptance of the new version before AI requests. Acceptance is stored only in your local workspace. See the Privacy Policy and Acceptable Use Policy.`},
 {id:'privacy',title:'Privacy Policy',text:`${review}

1. Operator and purpose
This is a private local build, not a hosted HIVE account service. No operator contact, jurisdiction, legal basis or retention requirement is invented here. Before public distribution, the responsible operator must provide accurate identity/contact details, applicable privacy information and a process for requests. The descriptions below reflect the actual implementation, not a blanket claim of GDPR or other legal compliance.

2. Data stored locally
The optional "Link your stuff" flow copies a generic prompt for you to send to ChatGPT yourself. HIVE does not read other ChatGPT conversations or memories. You paste a JSON reply, preview and review it, then explicitly save a personal profile. This profile is stored locally, separately from agent memories, and included in workspace backups. You can edit the pasted JSON before saving, replace or remove the saved profile, or turn sharing off. Earlier requests, exports and backups are not erased by removing the profile.

HIVE saves agent names, avatars, instructions, memory, team configurations, chats, missions, reports, attachments, settings, notifications, onboarding progress and policy-version acceptance timestamps in the current Windows user's HIVE data directory. Workspace content and migration/restore safety backups are plaintext JSON. Protect your Windows account and device. HIVE has no analytics, advertising, telemetry, automatic cloud sync or background model download.

3. Credentials and identity
If you sign in with ChatGPT, HIVE receives basic account identity such as email and account subject, an issued client registration, granted scopes, OAuth tokens and expiry data. Tokens are held outside renderer storage in a separate encrypted file using Electron safeStorage backed by Windows secure storage. A random host identifier is persisted for that installation. Credentials are excluded from workspace exports. ChatGPT sign-in does not grant HIVE access to your existing ChatGPT conversations, ChatGPT memories or Ember Dot. Multiple registrations are retained separately in the credential vault but share this Windows user's local workspace.

4. Data sent to selected providers
When personal-profile sharing is enabled, the reviewed profile is included as untrusted reference context for future requests from agents whose memory permission is enabled, across teams in this Windows user's workspace. It goes to whichever backend you select, including ChatGPT or Ollama. Copying the generic prompt, previewing a pasted profile and saving it do not make an AI request. ChatGPT's summary can be incomplete or wrong; only include information you want used in those future requests.

ChatGPT requests send the selected agent's instructions and enabled memory, the recent conversation context or mission context, selected direct text attachments when permitted, and specialist outputs needed for review to OpenAI. Requests use store:false and streaming; this is not a promise that the provider has no operational or legally required retention. Provider terms and privacy practices apply. Ollama requests go only to a configured loopback HTTP address; the local model/service's own behavior is outside HIVE. Report text can contain information from supplied files. Agent permission switches restrict direct input inclusion; they are not an information-flow isolation system between collaborators in a shared mission.

5. Dashboard sessions
The optional dashboard is local-only and disabled by default. Its address is not a password. A one-use, short-lived code shown by the desktop app creates a browser session protected by an HttpOnly, SameSite=Strict cookie. The cookie expires, is revoked when the dashboard stops, and is not placed in a URL or browser localStorage. CSRF protection and strict Host/Origin checks guard management requests. HTTP is used only on 127.0.0.1; remote/TLS hosting is not implemented. Authenticated dashboard users can access the owner's workspace, so share pairing access only with someone allowed to see all its content. No remote multi-tenant service exists.

6. Voice and microphone
Voice is optional and available in the Windows desktop app. The microphone is off at every launch until you explicitly enable it. Installed local Windows speech recognition processes microphone audio in memory. HIVE does not save audio recordings and does not send microphone audio to an AI provider. Recognized requests become editable text drafts by default. If you explicitly enable auto-send, recognized text is sent through the normal agent chat path and saved as ordinary chat history. Misrecognition is possible. Hands-free mode keeps recognition active until disabled, with a visible indicator and a timed follow-up target. Local Windows text-to-speech can read responses aloud if enabled; recognition pauses during speech playback to reduce feedback. Windows permissions and installed language/voice engines determine availability. Stop-listening and stop-speaking controls remain available. No voice command can authorize external tools, spending, filesystem changes or policy acceptance.

7. Retention, export and deletion
Content persists until you clear it, remove it, restore a different backup or erase the local workspace. Removing a team or conversation removes its current local view; earlier automatic migration/restore safety backups or user exports may still contain that data. Use desktop Settings → Erase local workspace to delete the app's known local state, credentials and app-created safety backups after confirmation. Erasure does not securely overwrite SSD blocks, uninstall the app, delete external exports, or remove information retained by OpenAI, Ollama or another recipient. Remote revocation may fail and will be reported. You can export your workspace without credentials before erasing it. Windows account separation does not protect against a person with administrative/device access.

8. Rights and questions
Applicable privacy rights, contacts, retention periods, processing roles and cross-border disclosures must be determined for any actual public deployment. HIVE's local export/deletion controls are useful product features and not a representation that every legal request is automatically fulfilled. Review the selected provider's policies as well. If you do not accept these drafts, you can exit HIVE; existing local data is preserved.`},
 {id:'aup',title:'Acceptable Use Policy',text:`${review}

Use HIVE lawfully and with permission. Follow the terms and safety requirements of the selected AI provider and the licenses for local models and supplied material.

Do not use HIVE to facilitate harm, fraud, exploitation, harassment, unauthorized access, credential theft or illegal activity. Do not upload personal information, confidential material or copyrighted work unless you have an appropriate right or authorization to use it. Do not represent generated material as verified professional advice or claim that a test or real-world action occurred when it did not.

Review code before executing it in any external development environment. Keep real credentials out of prompts and reports. Untrusted files and other agents' output can contain misleading instructions; HIVE does not grant those instructions authority to change permissions or execute actions.

Do not bypass provider limits or consent, automate ChatGPT's website, share another person's credentials, expose the optional local dashboard publicly or weaken its authentication. A pairing code grants access to the entire current Windows user's HIVE workspace; protect it like a temporary credential.

HIVE's available agents are role/instruction contexts powered by the chosen backend. No simulated agent responses are supplied in production. Model errors and unsupported actions must be acknowledged honestly. Agents cannot authorize spending, external messages or filesystem execution. User responsibility and this policy do not remove the need for the operator to meet applicable legal obligations.

These are drafts for private evaluation. Any enforcement process, reporting channel, age eligibility and legally required restrictions for a public service need to be specified and reviewed before distribution.`}
];
function manifest(){return {version,review,documents:docs.map(d=>({...d,hash:createHash('sha256').update(d.text).digest('hex')}))};}
function accepted(s){const last=s.policyAcceptances?.at(-1);return last?.version===version&&manifest().documents.every(d=>last.hashes?.[d.id]===d.hash);}
function accept(s,input){if(input?.version!==version||input?.accepted!==true)throw Error('Explicit acceptance of the current policies is required');const m=manifest();const record={version,acceptedAt:new Date().toISOString(),documents:m.documents.map(d=>d.id),hashes:Object.fromEntries(m.documents.map(d=>[d.id,d.hash]))};s.policyAcceptances.push(record);return record;}
module.exports={manifest,accepted,accept,version};
