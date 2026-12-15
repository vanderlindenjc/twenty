# Call fields for dialers: proposal

Context: Stride (CentralApp) is moving from Freshsales to Twenty Cloud, with Twenty as the single record of truth and an AI-first workflow where a human only makes the phone call. This branch adds the fields we need on the standard `call` and `callRecording` objects from #32659, so dialer apps (Aircall, Ringover, JustCall, Allo) and our Freshsales import can write the same shape.

It keeps the split from #32659: `call` holds what happened on the line, `callRecording` holds the media and what was derived from it, and an agent reads a call and its recordings in one query.

## Fields added

On `call`:

| Field | Type | UI | What it holds |
| --- | --- | --- | --- |
| `notes` | RICH_TEXT | editable | The caller's own notes. Main human input for the AI follow-up. |
| `talkDurationSeconds` | NUMBER | read-only | Talk time as the source reports it. Kept next to the timestamps because imports and some webhooks send a duration with no `answeredAt`. |
| `endReason` | SELECT | read-only | Why the call ended: `CALLER_HUNG_UP`, `AGENT_HUNG_UP`, `NO_AGENT_AVAILABLE`, `OUT_OF_HOURS`, `ABANDONED_IN_IVR`, `TRANSFERRED`, `OTHER`. Complements `status` (what happened) for missed-call routing. |
| `tags` | MULTI_SELECT | editable | Tags from the dialer or set by reps. Seeded with `FOLLOW_UP`, `PRICING`, `SUPPORT`; workspaces add their own. |
| `provider` | SELECT | read-only | Telephony service: `AIRCALL`, `ALLO`, `RINGOVER`, `JUSTCALL`, `IMPORT`, `OTHER`. Needed because imported history has no `applicationId`. Workspaces can add options. |

On `callRecording`:

| Field | Type | UI | What it holds |
| --- | --- | --- | --- |
| `sentiment` | SELECT | read-only | `POSITIVE`, `NEUTRAL`, `NEGATIVE`, from the provider's AI or our own pass on the transcript. |
| `language` | TEXT | read-only | Spoken language as a BCP 47 code (`fr-BE`, `nl-BE`). Belgium is multilingual, and the summary prompt depends on it. |

All new fields are nullable, so existing writers keep working.

## Who sends what

Based on each provider's public call API and webhooks. "AI add-on" means the provider sends it only with its paid conversation-intelligence product. A "?" means we have not confirmed it yet.

| Field | Aircall | Ringover | JustCall | Allo | Freshsales history |
| --- | --- | --- | --- | --- | --- |
| `notes` | yes | yes | yes | ? | yes |
| `talkDurationSeconds` | yes | yes | yes | yes (duration only) | yes (duration only) |
| `endReason` | yes (missed/hang-up reason) | yes | yes | ? | no |
| `tags` | yes | yes | yes | ? | no |
| `provider` | set by the app | set by the app | set by the app | set by the app | `IMPORT` |
| `sentiment` | AI add-on | AI add-on ? | AI add-on | no | no |
| `language` | AI add-on ? | AI add-on ? | AI add-on ? | no | no |
| `transcript` / `summary` (existing) | AI add-on | AI add-on | AI add-on | no | no |

Allo's `call.completed` webhook carries about ten fields, so an Allo app fills `status`, `direction`, timestamps or duration, and the recording link, and leaves the rest to our own transcription. The Freshsales history is 371k calls and 222k recordings (127 GB).

## A phone call recording with no meeting bot

`callRecording.status` and `recordingRequestStatus` are required, with defaults `SCHEDULED` and `REQUESTED`. That does not block a phone call: Fathom, Fireflies and Granola already write bot-less recordings by setting `status` explicitly, and the call recorder only acts on a recording that is `SCHEDULED` + `REQUESTED` with no `externalBotId`.

What a dialer app or importer should write:

- `status: COMPLETED` when there is audio, a transcript or a summary.
- `status: NOT_RECORDED` when the call was logged but not recorded.
- Leave `recordingRequestStatus` at its default.

The trap is the default. A dialer that omits `status` creates a recording that looks like a pending bot. This branch does not change it, because the recorder relies on it. If you prefer, a default that fits both (or an explicit `kind`) is a small follow-up.

## Transcript and summary are open to any writer

`transcript` and `summary` have `isUIEditable: false`, which only hides editing in the UI. The API accepts writes from any app or API key with write access to `callRecording`. The only `callRecording` hook stamps `applicationId` on create when the writer is an app. Nothing in this branch changes that.

## Transcript shape

This is not a new format. It is what `parseCallRecordingTranscriptEntries` in `twenty-shared` already reads, and what the recorder, Fathom and Fireflies apps already write (it follows Recall.ai's diarized output):

```json
[
  {
    "participant": { "name": "Jane Rep" },
    "words": [
      {
        "text": "Bonjour",
        "start_timestamp": { "relative": 0.4 },
        "end_timestamp": { "relative": 0.9 }
      }
    ]
  }
]
```

- One entry per speaker turn. `words` is required and must not be empty. Timestamps are optional, in seconds from the start of the audio.
- A dialer that only has sentence-level text can send one word per sentence, as the Fireflies app does.
- While a transcript is not ready, writers store a status marker instead: `{ "status": "PENDING" | "FAILED" | "EMPTY", "subCode"?: string }`.

## Upgrade path

`upgrade:2-73:add-dialer-call-fields` is a workspace command in the 2.73 folder, following `upgrade:2-73:add-chat-unread-message-count`. It creates the seven fields and their select options on workspaces that already have `call` and `callRecording`. If a workspace already has a custom field with the same name on that object, it skips that field and logs a warning instead of failing. It does not run collision renames like `upgrade:2-72:sync-call-standard-objects`.

A workspace upgrading from before 2.72 gets the new `call` fields earlier, from `upgrade:2-72:sync-call-standard-objects`, because that command collects every field of the current call definitions. The 2.73 command then finds them and skips them. Its spec pinned the option count, which goes from 16 to 32.

## Left to Twenty

- Whether a skipped name collision should be renamed, as #32659 does for objects.
- Adding the new fields to the call list view and the call record-page fields view (not done here, to keep the upgrade to fields only).
- The `SCHEDULED` default on `callRecording.status` for non-bot writers (see above).
- The tag seed options, if you would rather start with none.
- Translations: new labels go through the usual i18n pipeline; catalogs are not committed here.

Not in this branch, sent separately as design proposals: external recording storage (for the 127 GB of history), the phone-click handler, and the persistent call panel.
