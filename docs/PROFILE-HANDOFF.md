# Link your stuff

In **Settings → AI connection**, use **Link your stuff**:

1. Select **Copy prompt for ChatGPT**. Send that generic prompt in your own ChatGPT conversation.
2. Copy the JSON reply into **Paste ChatGPT's JSON reply**. Edit any inaccurate or unwanted details there.
3. Select **Preview profile**. Review the parsed fields, confirm saving, and choose whether to use the profile in future requests.
4. Select **Save reviewed profile**.

The saved profile appears below the importer. You can view it, turn sharing off, remove it, or paste a replacement. Editing the pasted reply invalidates a prior preview, so a changed reply needs another preview and review. Invalid or oversized replies do not replace an existing profile.

The prompt asks for a preferred display name, a short introduction, preferences, goals, projects, and relevant context. It asks ChatGPT to omit unknown facts, credentials, contact details, third-party private information, and sensitive details unless you specifically ask for them. You remain responsible for reviewing the result. ChatGPT may not have access to your other conversations or memories; this feature does not export your whole account.

Copying the prompt, previewing the reply, and saving the profile do not make an AI request. Once profile sharing is on, future requests include the reviewed profile as untrusted reference context for agents whose memory permission is enabled. This applies across teams and with the selected ChatGPT or Ollama backend. The feature does not rewrite agent instructions, agent memories, existing conversations, or provider settings.

The profile is stored in the workspace's local plaintext JSON and included in workspace backups. Login credentials stay separate. Disabling or removing a profile stops its inclusion in future requests; earlier requests, existing conversation context, reports, exports, safety backups, and provider-held copies can still contain previously used information.

## Reply format

Return one JSON object, optionally inside one JSON code fence:

```json
{
  "type": "hive-personal-profile",
  "version": 1,
  "displayName": "Example creator",
  "about": "I enjoy building small games.",
  "preferences": ["Explain things in clear steps."],
  "goals": ["Finish a first prototype."],
  "projects": [],
  "context": []
}
```

All fields are required. Unknown keys and unsupported versions are rejected. The display name allows 80 characters, the introduction 1500 characters, and each array at most 12 strings of up to 400 characters. The pasted reply allows at most 24,000 characters. Empty profiles are rejected with an explanation.

## Verification

Automated tests cover parsing and Unicode, malformed/oversized input, consent and stale-preview handling, HTML escaping, non-mutating previews, authenticated dashboard requests, persistence/backup validation, sharing switches, cross-team use, and memory permissions. UI-control checks use element/event adapters; they do not prove native Windows rendering, clipboard behavior, or a real ChatGPT summary. No real account data or AI service was used in those tests.
